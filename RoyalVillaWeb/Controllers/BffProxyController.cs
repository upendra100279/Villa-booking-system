using Microsoft.AspNetCore.Mvc;
using RoyalVillaWeb.Services;
using System.Text.Json;

namespace RoyalVillaWeb.Controllers
{
    /// <summary>
    /// Proxies authenticated write/read calls from the React SPA to RoyalVilla_API,
    /// attaching the JWT held in the httpOnly "rv_token" cookie. Public, read-only
    /// villa/amenity listings are called directly by the SPA and don't go through here.
    /// </summary>
    [Route("bff")]
    [ApiController]
    public class BffProxyController : ControllerBase
    {
        private readonly ApiProxyClient _proxy;

        public BffProxyController(ApiProxyClient proxy)
        {
            _proxy = proxy;
        }

        private string? Token => Request.Cookies[ApiProxyClient.TokenCookieName];

        private async Task<IActionResult> Relay(HttpMethod method, string apiPath, object? body = null)
        {
            if (string.IsNullOrEmpty(Token))
            {
                return Unauthorized(new { message = "Sign in required" });
            }

            var (status, content) = await _proxy.ForwardAsync(method, apiPath, Token, body);
            object payload;
            try { payload = JsonSerializer.Deserialize<JsonElement>(content); }
            catch { payload = new { message = content }; }

            return StatusCode(status, payload);
        }

        // ---- Villas (write operations; reads are public and hit the API directly) ----

        [HttpPost("villa")]
        public Task<IActionResult> CreateVilla([FromBody] JsonElement body) =>
            Relay(HttpMethod.Post, "/api/villa", body);

        [HttpPut("villa/{id:int}")]
        public Task<IActionResult> UpdateVilla(int id, [FromBody] JsonElement body) =>
            Relay(HttpMethod.Put, $"/api/villa/{id}", body);

        [HttpDelete("villa/{id:int}")]
        public Task<IActionResult> DeleteVilla(int id) =>
            Relay(HttpMethod.Delete, $"/api/villa/{id}");

        // ---- Villa amenities (write operations) ----

        [HttpPost("villa-amenitie")]
        public Task<IActionResult> CreateAmenity([FromBody] JsonElement body) =>
            Relay(HttpMethod.Post, "/api/villa-amenitie", body);

        [HttpPut("villa-amenitie/{id:int}")]
        public Task<IActionResult> UpdateAmenity(int id, [FromBody] JsonElement body) =>
            Relay(HttpMethod.Put, $"/api/villa-amenitie/{id}", body);

        [HttpDelete("villa-amenitie/{id:int}")]
        public Task<IActionResult> DeleteAmenity(int id) =>
            Relay(HttpMethod.Delete, $"/api/villa-amenitie/{id}");

        // ---- Bookings (fully protected — all calls go through the BFF) ----

        [HttpGet("booking")]
        public Task<IActionResult> GetAllBookings() =>
            Relay(HttpMethod.Get, "/api/booking");

        [HttpGet("booking/mine")]
        public Task<IActionResult> GetMyBookings() =>
            Relay(HttpMethod.Get, "/api/booking/mine");

        [HttpPost("booking")]
        public Task<IActionResult> CreateBooking([FromBody] JsonElement body) =>
            Relay(HttpMethod.Post, "/api/booking", body);

        [HttpDelete("booking/{id:int}")]
        public Task<IActionResult> CancelBooking(int id) =>
            Relay(HttpMethod.Delete, $"/api/booking/{id}");
    }
}
