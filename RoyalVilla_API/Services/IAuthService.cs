using AutoMapper;
using RoyalVilla.DTO;
using RoyalVilla_API.Data;

namespace RoyalVilla_API.Services
{
    public interface IAuthService
    {
        Task <UserDTO?>RegisterAsync(RegisterationRequestDTO registerationRequestDTO);
        Task <LoginResponseDTO> LoginAsync(LoginRequestDTO loginRequestDTO);
        Task<bool> IsEmailExistsAsync(string email);
    }
}
