import './styles.css'
import { initCatalog } from './ui/controller'
import { initBookingList } from './ui/bookings'
import { initBookingForm } from './ui/booking-form'

const bookingList = initBookingList(refreshData)
const bookingForm = initBookingForm(refreshData)
const catalog = initCatalog(bookingForm.setItem)

async function refreshData(): Promise<boolean> {
  const [catalogUpdated, bookingsUpdated] = await Promise.all([
    catalog.refresh(),
    bookingList.refresh(),
  ])

  return catalogUpdated && bookingsUpdated
}
