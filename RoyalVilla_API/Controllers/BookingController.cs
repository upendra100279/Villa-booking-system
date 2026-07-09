using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RoyalVilla.DTO;
using RoyalVilla_API.Data;
using RoyalVilla_API.Models;
using System.Security.Claims;

namespace RoyalVilla_API.Controllers.v1
{
    [Route("api/booking")]
    [ApiController]
    [Authorize]
    public class BookingController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly IMapper _mapper;

        public BookingController(ApplicationDbContext db, IMapper mapper)
        {
            _db = db;
            _mapper = mapper;
        }

        private int CurrentUserId =>
            int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        // GET api/booking  (Admin only — every reservation on the books)
        [HttpGet]
        [Authorize(Roles = "Admin")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<BookingDTO>>), StatusCodes.Status200OK)]
        public async Task<ActionResult<ApiResponse<IEnumerable<BookingDTO>>>> GetAllBookings()
        {
            var bookings = await _db.Bookings
                .Include(b => b.Villa)
                .Include(b => b.User)
                .OrderByDescending(b => b.CreatedDate)
                .ToListAsync();

            var dto = _mapper.Map<List<BookingDTO>>(bookings);
            return Ok(ApiResponse<IEnumerable<BookingDTO>>.Ok(dto, "Reservations retrieved successfully"));
        }

        // GET api/booking/mine  (the signed-in guest's own reservations)
        [HttpGet("mine")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<BookingDTO>>), StatusCodes.Status200OK)]
        public async Task<ActionResult<ApiResponse<IEnumerable<BookingDTO>>>> GetMyBookings()
        {
            var bookings = await _db.Bookings
                .Include(b => b.Villa)
                .Include(b => b.User)
                .Where(b => b.UserId == CurrentUserId)
                .OrderByDescending(b => b.CreatedDate)
                .ToListAsync();

            var dto = _mapper.Map<List<BookingDTO>>(bookings);
            return Ok(ApiResponse<IEnumerable<BookingDTO>>.Ok(dto, "Your reservations were retrieved successfully"));
        }

        // POST api/booking  (issue a new reservation)
        [HttpPost]
        [ProducesResponseType(typeof(ApiResponse<BookingDTO>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        public async Task<ActionResult<ApiResponse<BookingDTO>>> CreateBooking(BookingCreateDTO createDTO)
        {
            try
            {
                if (createDTO.CheckOut <= createDTO.CheckIn)
                {
                    return BadRequest(ApiResponse<object>.BadRequest("Check-out date must be after the check-in date"));
                }

                var villa = await _db.Villa.FirstOrDefaultAsync(v => v.Id == createDTO.VillaId);
                if (villa == null)
                {
                    return NotFound(ApiResponse<object>.NotFound($"Villa with ID {createDTO.VillaId} was not found"));
                }

                if (createDTO.Guests > villa.Occupancy)
                {
                    return BadRequest(ApiResponse<object>.BadRequest(
                        $"This villa sleeps a maximum of {villa.Occupancy} guests"));
                }

                var overlapping = await _db.Bookings.AnyAsync(b =>
                    b.VillaId == createDTO.VillaId &&
                    b.Status != "Cancelled" &&
                    createDTO.CheckIn < b.CheckOut &&
                    b.CheckIn < createDTO.CheckOut);

                if (overlapping)
                {
                    return BadRequest(ApiResponse<object>.BadRequest("This villa is already booked for part of that date range"));
                }

                var nights = (createDTO.CheckOut.Date - createDTO.CheckIn.Date).Days;

                var booking = new Booking
                {
                    VillaId = createDTO.VillaId,
                    UserId = CurrentUserId,
                    CheckIn = createDTO.CheckIn,
                    CheckOut = createDTO.CheckOut,
                    Guests = createDTO.Guests,
                    TotalPrice = nights * villa.Rate,
                    Status = "Confirmed",
                    CreatedDate = DateTime.Now
                };

                await _db.Bookings.AddAsync(booking);
                await _db.SaveChangesAsync();

                await _db.Entry(booking).Reference(b => b.Villa).LoadAsync();
                await _db.Entry(booking).Reference(b => b.User).LoadAsync();

                var response = ApiResponse<BookingDTO>.CreatedAt(_mapper.Map<BookingDTO>(booking), "Reservation issued successfully");
                return CreatedAtAction(nameof(GetMyBookings), response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<object>.Error(500, "An error occurred while creating the reservation", ex.Message));
            }
        }

        // DELETE api/booking/{id}  (cancel — the owning guest, or an Admin)
        [HttpDelete("{id:int}")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status403Forbidden)]
        public async Task<ActionResult<ApiResponse<object>>> CancelBooking(int id)
        {
            var booking = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == id);
            if (booking == null)
            {
                return NotFound(ApiResponse<object>.NotFound($"Reservation with ID {id} was not found"));
            }

            var isAdmin = User.IsInRole("Admin");
            if (!isAdmin && booking.UserId != CurrentUserId)
            {
                return StatusCode(403, ApiResponse<object>.Error(403, "You can only cancel your own reservations"));
            }

            booking.Status = "Cancelled";
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<object>.NoContent("Reservation cancelled successfully"));
        }
    }
}
