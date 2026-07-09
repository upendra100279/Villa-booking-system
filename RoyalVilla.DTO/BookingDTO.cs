namespace RoyalVilla.DTO
{
    public class BookingDTO
    {
        public int Id { get; set; }
        public int VillaId { get; set; }
        public string? VillaName { get; set; }
        public int UserId { get; set; }
        public string? UserName { get; set; }
        public string? UserEmail { get; set; }
        public DateTime CheckIn { get; set; }
        public DateTime CheckOut { get; set; }
        public int Guests { get; set; }
        public double TotalPrice { get; set; }
        public string Status { get; set; } = "Confirmed";
        public DateTime CreatedDate { get; set; }
    }
}
