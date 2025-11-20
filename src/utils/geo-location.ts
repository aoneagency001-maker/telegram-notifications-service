/**
 * Geo Location Utility
 * Получение геолокации по IP адресу
 */

interface GeoData {
  country: string;
  city: string;
  region: string;
  timezone: string;
  isp: string;
}

/**
 * Получает геолокацию по IP адресу
 * Использует бесплатный сервис ip-api.com
 * @param ip - IP адрес
 * @returns Данные о геолокации
 */
export async function getGeoLocation(ip: string): Promise<GeoData> {
  try {
    // Используем бесплатный сервис ip-api.com
    const response = await fetch(`http://ip-api.com/json/${ip}?lang=ru`);
    const data = (await response.json()) as {
      status: string;
      country?: string;
      city?: string;
      regionName?: string;
      timezone?: string;
      isp?: string;
    };

    if (data.status === "success") {
      return {
        country: data.country || "Unknown",
        city: data.city || "Unknown",
        region: data.regionName || "Unknown",
        timezone: data.timezone || "Unknown",
        isp: data.isp || "Unknown",
      };
    }
  } catch (error) {
    console.error("[GEO-LOCATION] Geo location error:", error);
  }

  return {
    country: "Unknown",
    city: "Unknown",
    region: "Unknown",
    timezone: "Unknown",
    isp: "Unknown",
  };
}

