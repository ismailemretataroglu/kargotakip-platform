import type { ShipmentStatus } from '../api/types'

/** "KT4821993017" → "KT 4821 9930 17" (okunması kolay olsun diye) */
export function formatTrackingNumber(tn: string): string {
  const clean = tn.replace(/\s+/g, '').toUpperCase()
  const m = clean.match(/^([A-Z]{2})(\d{4})(\d{4})(\d{2})$/)
  return m ? `${m[1]} ${m[2]} ${m[3]} ${m[4]}` : clean
}

/** Kullanıcının boşluklu/küçük harfli girişini API'nin beklediği biçime çevirir. */
export function normalizeTrackingNumber(input: string): string {
  return input.replace(/\s+/g, '').toUpperCase()
}

const CITY_CODES: Record<string, string> = {
  istanbul: 'IST', ankara: 'ANK', izmir: 'IZM', konya: 'KYA', antalya: 'AYT', bursa: 'BRS',
  adana: 'ADA', gaziantep: 'GZT', kayseri: 'ASR', trabzon: 'TZX', samsun: 'SSX', eskişehir: 'ESK',
  diyarbakır: 'DIY', erzurum: 'ERZ', van: 'VAN', mersin: 'MER', kocaeli: 'KOC', gebze: 'GBZ',
  denizli: 'DNZ', malatya: 'MLX', sakarya: 'SKR', manisa: 'MNS', hatay: 'HTY', muğla: 'MGL',
}

/** Bir konum metninden ("Gebze Aktarma Merkezi") 3 harfli kısa kod üretir. */
export function cityCode(location: string): string {
  const first = location.trim().split(/\s+/)[0]?.toLocaleLowerCase('tr-TR') ?? ''
  return CITY_CODES[first] ?? first.slice(0, 3).toLocaleUpperCase('tr-TR')
}

const dateTime = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const timeOnly = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' })

/** Bugünse "Bugün 08.05", dünse "Dün 19.30", değilse "15 Ara 16.42" */
export function formatWhen(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const day = 24 * 60 * 60 * 1000
  const t = timeOnly.format(d).replace(':', '.')
  if (d.getTime() >= startOfToday) return `Bugün ${t}`
  if (d.getTime() >= startOfToday - day) return `Dün ${t}`
  return dateTime.format(d).replace(':', '.')
}

export const STATUS_LABELS: Record<ShipmentStatus, string> = {
  ACCEPTED: 'Kabul edildi',
  IN_TRANSIT: 'Yolda',
  AT_DELIVERY_BRANCH: 'Teslimat şubesinde',
  OUT_FOR_DELIVERY: 'Dağıtımda',
  DELIVERED: 'Teslim edildi',
  RETURNED: 'İade edildi',
}

/** Backend'deki ShipmentStatus.canTransitionTo ile aynı kurallar (formda yalnızca geçerli seçenekleri göstermek için). */
export const NEXT_STATUSES: Record<ShipmentStatus, ShipmentStatus[]> = {
  ACCEPTED: ['IN_TRANSIT', 'RETURNED'],
  IN_TRANSIT: ['IN_TRANSIT', 'AT_DELIVERY_BRANCH', 'RETURNED'],
  AT_DELIVERY_BRANCH: ['OUT_FOR_DELIVERY', 'RETURNED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'AT_DELIVERY_BRANCH', 'RETURNED'],
  DELIVERED: [],
  RETURNED: [],
}

/** Müşteriye gösterilen tek cümlelik açıklama */
export function statusSentence(status: ShipmentStatus, delayed: boolean, destination: string): string {
  if (delayed && status !== 'DELIVERED' && status !== 'RETURNED') {
    return 'Gönderiniz planlanandan geç ilerliyor. Ekibimiz durumu takip ediyor, hareket olduğunda size SMS ile haber vereceğiz.'
  }
  switch (status) {
    case 'ACCEPTED':
      return 'Gönderiniz şubemizde kabul edildi ve yola çıkmak için sırada.'
    case 'IN_TRANSIT':
      return `Gönderiniz ${destination} yönüne doğru yolda.`
    case 'AT_DELIVERY_BRANCH':
      return `Gönderiniz ${destination} teslimat şubesine ulaştı, kısa süre içinde dağıtıma çıkacak.`
    case 'OUT_FOR_DELIVERY':
      return 'Kuryemiz gönderinizle yola çıktı. Bugün teslim edilecek.'
    case 'DELIVERED':
      return 'Gönderiniz teslim edildi. Bizi tercih ettiğiniz için teşekkürler.'
    case 'RETURNED':
      return 'Gönderiniz göndericiye iade edildi.'
  }
}
