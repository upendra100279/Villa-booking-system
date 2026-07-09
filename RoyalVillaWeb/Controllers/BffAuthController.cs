using Microsoft.AspNetCore.Mvc;
using RoyalVillaWeb.Services;
using System.IdentityModel.Tokens.Jwt;
using System.Text.Json;

namespace RoyalVillaWeb.Controllers
{
    /// <summary>
    /// BFF (Backend-for-Frontend) auth endpoints consumed by the React SPA.
    /// Credentials are forwarded to RoyalVilla_API; the JWT that comes back
    /// is stored in a secure, httpOnly cookie instead of being handed to the
    /// browser, so client-side JS never touches the token.
    /// </summary>
    [Route("bff/auth")]
    [ApiController]
    public class BffAuthController : ControllerBase
    {
        private readonly ApiProxyClient _proxy;
        private readonly IWebHostEnvironment _env;

        public BffAuthController(ApiProxyClient proxy, IWebHostEnvironment env)
        {
            _proxy = proxy;
            _env = env;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] JsonElement body)
        {
            var (status, content) = await _proxy.ForwardAsync(HttpMethod.Post, "/api/auth/login", null, body);
            if (status is < 200 or >= 300)
            {
                return StatusCode(status, RawJson(content));
            }

            using var doc = JsonDocument.Parse(content);
            var data = doc.RootElement.TryGetProperty("data", out var d) ? d : doc.RootElement;
            var token = data.TryGetProperty("token", out var t) ? t.GetString() : null;

            if (string.IsNullOrEmpty(token))
            {
                return StatusCode(500, new { message = "Login succeeded but no token was returned by the API" });
            }

            Response.Cookies.Append(ApiProxyClient.TokenCookieName, token, new CookieOptions
            {
                HttpOnly = true,
                // In local dev, the SPA is usually served over plain http (Vite's default),
                // and a Secure cookie would be silently dropped by the browser in that case.
                // In production this should always be true (served over https).
                Secure = !_env.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Expires = DateTimeOffset.UtcNow.AddDays(7)
            });

            var user = data.TryGetProperty("userDTO", out var u) ? u.Clone() : (JsonElement?)null;
            return Ok(new { userDTO = user });
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] JsonElement body)
        {
            var (status, content) = await _proxy.ForwardAsync(HttpMethod.Post, "/api/auth/register", null, body);
            return StatusCode(status, RawJson(content));
        }

        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete(ApiProxyClient.TokenCookieName);
            return Ok(new { message = "Signed out" });
        }

        [HttpGet("me")]
        public IActionResult Me()
        {
            var token = Request.Cookies[ApiProxyClient.TokenCookieName];
            if (string.IsNullOrEmpty(token))
            {
                return Unauthorized();
            }

            try
            {
                var handler = new JwtSecurityTokenHandler();
                var jwt = handler.ReadJwtToken(token);

                string? Claim(string type) => jwt.Claims.FirstOrDefault(c => c.Type == type)?.Value;

                var result = new
                {
                    id = Claim(System.Security.Claims.ClaimTypes.NameIdentifier) ?? Claim("sub"),
                    name = Claim(System.Security.Claims.ClaimTypes.Name) ?? Claim("name"),
                    email = Claim(System.Security.Claims.ClaimTypes.Email) ?? Claim("email"),
                    role = Claim(System.Security.Claims.ClaimTypes.Role) ?? Claim("role"),
                };

                return Ok(result);
            }
            catch
            {
                Response.Cookies.Delete(ApiProxyClient.TokenCookieName);
                return Unauthorized();
            }
        }

        private static object RawJson(string content)
        {
            try
            {
                return JsonSerializer.Deserialize<JsonElement>(content);
            }
            catch
            {
                return new { message = content };
            }
        }
    }
}
