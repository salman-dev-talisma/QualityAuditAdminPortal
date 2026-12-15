using Newtonsoft.Json;
using System.Collections.Generic;

namespace QA_Admin_Web_API.Models
{
    public class AllSecretRequest
    {
        [JsonProperty("searchTerm")]
        public string SearchTerm { get; set; } = "";

        [JsonProperty("pageNumber")]
        public int PageNumber { get; set; } = 1;

        [JsonProperty("pageSize")]
        public int PageSize { get; set; } = 10;

        // --- New Sorting Fields ---
        [JsonProperty("sortField")]
        public string SortField { get; set; } = "createdOn"; // Default sort by Created Date

        [JsonProperty("sortOrder")]
        public string SortOrder { get; set; } = "asc"; // Default Ascending
    }

    // PagedResult class remains the same...
    public class PagedResult<T>
    {
        public List<T> Items { get; set; }
        public int TotalCount { get; set; }
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
        public int TotalPages { get; set; }
    }
}