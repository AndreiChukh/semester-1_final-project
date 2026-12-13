import './styles.css'
import { initCatalog } from './ui/controller'
import { initBookingList } from './ui/bookings'
import { initBookingForm } from './ui/booking-form'

const bookingList = initBookingList(refreshData)
const bookingForm = initBookingForm(refreshData, selectMeeting)

const catalog = initCatalog(bookingForm.setItem, bookingForm.restoreDraftSelection)

function selectMeeting(id: string | null): boolean {
  return catalog.selectItem(id)
}

async function refreshData(): Promise<boolean> {
  const [catalogUpdated, bookingsUpdated] = await Promise.all([
    catalog.refresh(),
    bookingList.refresh(),
  ])

  return catalogUpdated && bookingsUpdated
}
