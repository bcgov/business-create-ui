import Vuetify from 'vuetify'
import { createPinia, setActivePinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { useStore } from '@/store/store'
import ConfirmBusinesses from '@/components/Amalgamation/ConfirmBusinesses.vue'

const vuetify = new Vuetify({})
setActivePinia(createPinia())
const store = useStore()

describe('ConfirmBusinesses', () => {
  let wrapper: any

  const build = (confirmed: boolean, showErrors: boolean) => {
    store.setAmalgamatingBusinessesConfirmed(confirmed)
    store.setShowErrors(showErrors)
    return mount(ConfirmBusinesses, { vuetify })
  }

  afterEach(() => {
    wrapper.destroy()
    store.setAmalgamatingBusinessesConfirmed(false)
    store.setShowErrors(false)
  })

  it('renders the label and statement', () => {
    wrapper = build(false, false)
    expect(wrapper.find('.title-label').text()).toBe('Confirm Businesses')
    expect(wrapper.text()).toContain('businesses listed above are correct')
    expect(wrapper.find('em').text()).toBe('Business Corporations Act')
  })

  it('is unchecked by default and shows no error before errors are shown', () => {
    wrapper = build(false, false)
    expect((wrapper.find('input[type="checkbox"]').element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.find('#confirm-businesses').classes()).not.toContain('invalid-section')
    expect(wrapper.text()).not.toContain('Check this box to continue')
  })

  it('shows the error state when errors are shown and the box is unchecked', () => {
    wrapper = build(false, true)
    expect(wrapper.find('#confirm-businesses').classes()).toContain('invalid-section')
    expect(wrapper.text()).toContain('Check this box to continue')
  })

  it('keeps the title from turning red', () => {
    wrapper = build(false, true)
    expect(wrapper.find('#confirm-businesses').classes()).toContain('prevent-red-title')
  })

  it('shows no error when checked, even if errors are shown', () => {
    wrapper = build(true, true)
    expect(wrapper.find('#confirm-businesses').classes()).not.toContain('invalid-section')
    expect(wrapper.text()).not.toContain('Check this box to continue')
  })

  it('updates the store when the checkbox is toggled', async () => {
    wrapper = build(false, false)
    await wrapper.find('input[type="checkbox"]').trigger('change')
    expect(store.getAmalgamatingBusinessesConfirmed).toBe(true)
  })
})
