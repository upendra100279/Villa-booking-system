using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RoyalVilla_API.Models
{
    public class Booking
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [ForeignKey(nameof(Villa))]
        public int VillaId { get; set; }
        public Villa? Villa { get; set; }

        [Required]
        [ForeignKey(nameof(User))]
        public int UserId { get; set; }
        public User? User { get; set; }

        [Required]
        public DateTime CheckIn { get; set; }

        [Required]
        public DateTime CheckOut { get; set; }

        [Required]
        public int Guests { get; set; }

        public double TotalPrice { get; set; }

        [MaxLength(30)]
        public string Status { get; set; } = "Confirmed";

        public DateTime CreatedDate { get; set; }
    }
}
