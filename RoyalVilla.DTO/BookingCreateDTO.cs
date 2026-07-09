using System.ComponentModel.DataAnnotations;

namespace RoyalVilla.DTO
{
    public class BookingCreateDTO
    {
        [Required]
        public int VillaId { get; set; }

        [Required]
        public DateTime CheckIn { get; set; }

        [Required]
        public DateTime CheckOut { get; set; }

        [Required]
        [Range(1, 100)]
        public int Guests { get; set; }
    }
}
