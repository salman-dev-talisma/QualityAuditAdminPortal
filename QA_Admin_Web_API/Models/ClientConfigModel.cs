using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;

namespace QA_Admin_Web_API.Models
{
    public class ClientConfigDto
    {
        public string DbId { get; set; }           // Maps to Secret.Name
        public List<string> AllowedUrls { get; set; } // Maps to Secret.Value (Parsed)
        public string Description { get; set; }    // Maps to Secret.ContentType
        public bool IsActive { get; set; }         // Maps to Secret.Enabled
        public DateTimeOffset? CreatedAt { get; set; }
        public DateTimeOffset? UpdatedAt { get; set; }
        public DateTimeOffset? ValidFrom { get; set; }  // Maps to ActivationDate
        public DateTimeOffset? ValidUntil { get; set; } // Maps to ExpiryDate
    }

    public class ClientConfigInput
    {
        public string DbId { get; set; }
        public List<string> AllowedUrls { get; set; }
        public string Description { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime? ValidFrom { get; set; }
        public DateTime? ValidUntil { get; set; }
    }
}