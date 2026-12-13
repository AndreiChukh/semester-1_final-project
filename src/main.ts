import './styles.css'
import musicLogoUrl from './assets/music.svg'
import { initCatalog } from './ui/controller'
import { initBookingList } from './ui/bookings'
import { initBookingForm } from './ui/booking-form'

const logo = document.querySelector<HTMLImageElement>('#brand-logo')

if (logo) {
  logo.src = musicLogoUrl
}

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
