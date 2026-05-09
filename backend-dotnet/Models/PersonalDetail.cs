using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("personal_details")]
    public class PersonalDetail
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("user_id")]
        public long? UserId { get; set; }

        [ForeignKey("UserId")]
        public User? User { get; set; }

        [Column("date_of_birth")]
        public DateTime? DateOfBirth { get; set; }
        [Column("gender")]
        public string? Gender { get; set; }
        [Column("marital_status")]
        public string? MaritalStatus { get; set; }
        [Column("blood_group")]
        public string? BloodGroup { get; set; }
        [Column("phone_number")]
        public string? PhoneNumber { get; set; }
        [Column("alternate_phone")]
        public string? AlternatePhone { get; set; }
        [Column("address")]
        public string? Address { get; set; }
        [Column("city")]
        public string? City { get; set; }
        [Column("state")]
        public string? State { get; set; }
        [Column("country")]
        public string? Country { get; set; }
        [Column("pincode")]
        public string? Pincode { get; set; }
        [Column("emergency_contact_name")]
        public string? EmergencyContactName { get; set; }
        [Column("emergency_contact_number")]
        public string? EmergencyContactNumber { get; set; }
    }
}
