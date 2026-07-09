using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace RoyalVillaWeb.Services
{
    /// <summary>
    /// Thin helper the BFF controllers use to forward requests to RoyalVilla_API,
    /// attaching the JWT that is held server-side in the httpOnly "rv_token" cookie.
    /// The browser/JS never sees this token.
    /// </summary>
    public class ApiProxyClient
    {
        private readonly HttpClient _http;
        public const string TokenCookieName = "rv_token";

        public ApiProxyClient(HttpClient http, IConfiguration configuration)
        {
            _http = http;
            var baseUrl = configuration["ApiSettings:BaseUrl"] ?? "https://localhost:7171";
            _http.BaseAddress = new Uri(baseUrl);
        }

        public async Task<(int StatusCode, string Body)> ForwardAsync(
            HttpMethod method, string relativePath, string? token, object? body = null)
        {
            var request = new HttpRequestMessage(method, relativePath);

            if (!string.IsNullOrEmpty(token))
            {
                request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
            }

            if (body != null)
            {
                var json = JsonSerializer.Serialize(body);
                request.Content = new StringContent(json, Encoding.UTF8, "application/json");
            }

            var response = await _http.SendAsync(request);
            var content = await response.Content.ReadAsStringAsync();
            return ((int)response.StatusCode, content);
        }
    }
}
