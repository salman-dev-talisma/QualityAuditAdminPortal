using System;
using System.Runtime.Caching;
using System.Threading.Tasks;

namespace QA_Admin_Web_API.Services
{
    public static class CacheService
    {
        private static readonly MemoryCache _cache = MemoryCache.Default;

        // Cache for 24 hours (1440 minutes) to minimize Azure calls
        private const int DefaultCacheMinutes = 1440;

        public static T GetOrSet<T>(string key, Func<T> getItemCallback)
        {
            if (_cache.Contains(key))
            {
                return (T)_cache.Get(key);
            }

            T item = getItemCallback();

            if (item != null)
            {
                _cache.Add(key, item, DateTimeOffset.Now.AddMinutes(DefaultCacheMinutes));
            }

            return item;
        }

        public static async Task<T> GetOrSetAsync<T>(string key, Func<Task<T>> getItemCallback)
        {
            if (_cache.Contains(key))
            {
                return (T)_cache.Get(key);
            }

            T item = await getItemCallback();

            if (item != null)
            {
                _cache.Add(key, item, DateTimeOffset.Now.AddMinutes(DefaultCacheMinutes));
            }

            return item;
        }

        public static void Remove(string key)
        {
            if (_cache.Contains(key)) _cache.Remove(key);
        }
    }
}