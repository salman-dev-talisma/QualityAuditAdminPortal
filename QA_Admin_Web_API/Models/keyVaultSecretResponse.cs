using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Configuration;

namespace QA_Admin_Web_API.Models
{
    public class SecretResponse
    {
        private static readonly string keyVaultSecretSpaceIdentifier = ConfigurationManager.AppSettings["AzureSecretKeySpaceIdentifier"];

        private string _name;

        [JsonProperty("name")]
        public string Name
        {
            get => _name;
            set => _name = value?.Replace(keyVaultSecretSpaceIdentifier, " ");
        }

        [JsonProperty("value")]
        public string Value { get; set; }

        [JsonProperty("id")]
        public string Id { get; set; }

        [JsonProperty("contentType")]
        public string ContentType { get; set; }

        [JsonProperty("enabled")]
        public bool? Enabled { get; set; }

        [JsonProperty("createdOn")]
        public DateTimeOffset? CreatedOn { get; set; }

        [JsonProperty("updatedOn")]
        public DateTimeOffset? UpdatedOn { get; set; }

        [JsonProperty("activationDate")]
        public DateTimeOffset? ActivationDate { get; set; }

        [JsonProperty("expiresOn")]
        public DateTimeOffset? ExpiresOn { get; set; }

        [JsonProperty("tags")]
        public Dictionary<string, string> Tags { get; set; }

        [JsonProperty("version")]
        public string Version { get; set; }

        [JsonProperty("recoveryLevel")]
        public string RecoveryLevel { get; set; }

        [JsonProperty("managed")]
        public bool? Managed { get; set; }
    }
}