using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Configuration;

namespace QA_Admin_Web_API.Models
{
    public class BaseSecretRequest
    {
        private static readonly string keyVaultSecretSpaceIdentifier = ConfigurationManager.AppSettings["AzureSecretKeySpaceIdentifier"];
        private string _name;
        private string _originalName;

        [Required]
        [JsonProperty("name")]
        public string Name { get => _name; set {
                _originalName = value;
                _name = value?.Replace(" ", keyVaultSecretSpaceIdentifier);
            } 
        }
        protected string OriginalName => _originalName;
    }

    public class CreateSecretRequest : BaseSecretRequest
    {
        [Required(ErrorMessage = "Value is required when creating a secret.")]
        [JsonProperty("value")]
        public string Value { get; set; }

        [JsonProperty("contentType")]
        public string ContentType => OriginalName;

        [JsonProperty("enabled")]
        public bool? Enabled { get; set; }

        [JsonProperty("activationDate")]
        public DateTime? ActivationDate { get; set; }

        [JsonProperty("expiresOn")]
        public DateTime? ExpiresOn { get; set; }

        [JsonProperty("tags")]
        public Dictionary<string, string> Tags { get; set; }
    }

    public class UpdateSecretRequest : BaseSecretRequest
    {
        [JsonProperty("value")]
        public string Value { get; set; } 

        [JsonProperty("contentType")]
        public string ContentType=> OriginalName;

        [JsonProperty("enabled")]
        public bool? Enabled { get; set; }

        [JsonProperty("activationDate")]
        public DateTime? ActivationDate { get; set; }

        [JsonProperty("expiresOn")]
        public DateTime? ExpiresOn { get; set; }

        [JsonProperty("tags")]
        public Dictionary<string, string> Tags { get; set; }
    }
}