/* eslint-disable max-len */
import Vue from 'vue'
import Vuetify from 'vuetify'
import { createPinia, setActivePinia } from 'pinia'
import { useStore } from '@/store/store'
import { mount, shallowMount } from '@vue/test-utils'
import AmalgamatingBusinesses from '@/components/Amalgamation/AmalgamatingBusinesses.vue'
import BusinessTable from '@/components/Amalgamation/BusinessTable.vue'
import { AmlRoles, AmlTypes, AuthorizationRoles, FilingStatus } from '@/enums'
import { CorpTypeCd } from '@bcrs-shared-components/corp-type-module'
import { AmalgamationTypes, EntityStates, FilingTypes, JurisdictionLocation,
  RestorationTypes } from '@bcrs-shared-components/enums'
import { AuthServices, LegalServices } from '@/services'
import { AmalgamatingBusinessIF } from '@/interfaces'
import * as FeatureFlags from '@/utils/feature-flag-utils'
import { setAuthRole } from '../set-auth-role'

const vuetify = new Vuetify({})
setActivePinia(createPinia())
const store = useStore()

describe('Amalgamating Businesses - components and validity', () => {
  let wrapper: any

  beforeEach(() => {
    // initial state
    store.stateModel.tombstone.filingType = FilingTypes.AMALGAMATION_APPLICATION

    wrapper = mount(AmalgamatingBusinesses, { vuetify })
  })

  afterEach(() => {
    wrapper.destroy()
  })

  it('renders as staff', async () => {
    // set state
    setAuthRole(store, AuthorizationRoles.STAFF)
    await Vue.nextTick()

    // verify components
    expect(wrapper.findComponent(AmalgamatingBusinesses).exists()).toBe(true)
    expect(wrapper.find('#add-amalgamating-business-button').exists()).toBe(true)
    expect(wrapper.find('#add-foreign-business-button').exists()).toBe(true)
    expect(wrapper.find('#add-amalgamating-business-panel').exists()).toBe(false)
    expect(wrapper.find('#add-foreign-business-panel').exists()).toBe(false)
    expect(wrapper.findComponent(BusinessTable).exists()).toBe(true)
    expect(wrapper.find('.v-snack').exists()).toBe(true)
  })

  it('renders as non-staff', async () => {
    // set state
    setAuthRole(store, AuthorizationRoles.PUBLIC_USER)
    await Vue.nextTick()

    // verify components
    expect(wrapper.findComponent(AmalgamatingBusinesses).exists()).toBe(true)
    expect(wrapper.find('#add-amalgamating-business-button').exists()).toBe(true)
    expect(wrapper.find('#add-foreign-business-button').exists()).toBe(false)
    expect(wrapper.find('#add-amalgamating-business-panel').exists()).toBe(false)
    expect(wrapper.find('#add-foreign-business-panel').exists()).toBe(false)
    expect(wrapper.findComponent(BusinessTable).exists()).toBe(true)
    expect(wrapper.find('.v-snack').exists()).toBe(true)
  })

  it('computes haveHoldingBusiness correctly', () => {
    // verify with no holding businesses
    store.stateModel.amalgamation.amalgamatingBusinesses = []
    expect(wrapper.vm.haveHoldingBusiness).toBe(false)

    // verify with a holding business
    store.stateModel.amalgamation.amalgamatingBusinesses = [
      { role: AmlRoles.HOLDING } as AmalgamatingBusinessIF
    ]
    expect(wrapper.vm.haveHoldingBusiness).toBe(true)
  })

  it('computes havePrimaryBusiness correctly', () => {
    // verify with no primary businesses
    store.stateModel.amalgamation.amalgamatingBusinesses = []
    expect(wrapper.vm.havePrimaryBusiness).toBe(false)

    // verify with a primary business
    store.stateModel.amalgamation.amalgamatingBusinesses = [
      { role: AmlRoles.PRIMARY } as AmalgamatingBusinessIF
    ]
    expect(wrapper.vm.havePrimaryBusiness).toBe(true)
  })

  it('computes haveAmalgamatingBusinesses correctly - regular amalgamation', () => {
    store.stateModel.amalgamation.type = AmalgamationTypes.REGULAR

    // verify amalgamation with less than 2 amalgamating businesses
    store.stateModel.amalgamation.amalgamatingBusinesses = [
      { role: AmlRoles.AMALGAMATING } as AmalgamatingBusinessIF
    ]
    expect(wrapper.vm.haveAmalgamatingBusinesses).toBe(false)

    // verify amalgamation with 2 amalgamating businesses
    store.stateModel.amalgamation.amalgamatingBusinesses = [
      { role: AmlRoles.AMALGAMATING } as AmalgamatingBusinessIF,
      { role: AmlRoles.AMALGAMATING } as AmalgamatingBusinessIF
    ]
    expect(wrapper.vm.haveAmalgamatingBusinesses).toBe(true)
  })

  it('computes haveAmalgamatingBusinesses correctly - short-form amalgamation', () => {
    store.stateModel.amalgamation.type = AmalgamationTypes.HORIZONTAL

    // verify with less than 1 amalgamating business
    store.stateModel.amalgamation.amalgamatingBusinesses = []
    expect(wrapper.vm.haveAmalgamatingBusinesses).toBe(false)

    // verify with 1 amalgamating business
    store.stateModel.amalgamation.amalgamatingBusinesses = [
      { role: AmlRoles.AMALGAMATING } as AmalgamatingBusinessIF
    ]
    expect(wrapper.vm.haveAmalgamatingBusinesses).toBe(true)
  })
})

describe('Amalgamating Businesses - computes businessTableValid correctly', () => {
  const businessTableValidTests = [
    // NB: for regular, haveHoldingBusiness isn't used
    { type: AmalgamationTypes.REGULAR, haveAmalgamatingBusinesses: false, allOk: false, expected: false },
    { type: AmalgamationTypes.REGULAR, haveAmalgamatingBusinesses: false, allOk: true, expected: false },
    { type: AmalgamationTypes.REGULAR, haveAmalgamatingBusinesses: true, allOk: false, expected: false },
    { type: AmalgamationTypes.REGULAR, haveAmalgamatingBusinesses: true, allOk: true, expected: true },
    { type: AmalgamationTypes.VERTICAL, haveHoldingBusiness: false, haveAmalgamatingBusinesses: false, allOk: false, expected: false },
    { type: AmalgamationTypes.VERTICAL, haveHoldingBusiness: false, haveAmalgamatingBusinesses: false, allOk: true, expected: false },
    { type: AmalgamationTypes.VERTICAL, haveHoldingBusiness: false, haveAmalgamatingBusinesses: true, allOk: false, expected: false },
    { type: AmalgamationTypes.VERTICAL, haveHoldingBusiness: false, haveAmalgamatingBusinesses: true, allOk: true, expected: false },
    { type: AmalgamationTypes.VERTICAL, haveHoldingBusiness: true, haveAmalgamatingBusinesses: false, allOk: false, expected: false },
    { type: AmalgamationTypes.VERTICAL, haveHoldingBusiness: true, haveAmalgamatingBusinesses: false, allOk: true, expected: false },
    { type: AmalgamationTypes.VERTICAL, haveHoldingBusiness: true, haveAmalgamatingBusinesses: true, allOk: false, expected: false },
    { type: AmalgamationTypes.VERTICAL, haveHoldingBusiness: true, haveAmalgamatingBusinesses: true, allOk: true, expected: true }
  ]

  for (let i = 0; i < businessTableValidTests.length; i++) {
    it(`test ${i}`, () => {
      store.stateModel.tombstone.filingType = FilingTypes.AMALGAMATION_APPLICATION
      store.stateModel.amalgamation.type = businessTableValidTests[i].type

      // NB: use shallowMount so BusinessTable doesn't affect data
      const wrapper = shallowMount(AmalgamatingBusinesses, {
        computed: {
          haveAmalgamatingBusinesses: {
            get (): boolean { return businessTableValidTests[i].haveAmalgamatingBusinesses }
          },
          haveHoldingBusiness: {
            get (): boolean { return businessTableValidTests[i].haveHoldingBusiness }
          }
        },
        data: () => ({ allOk: businessTableValidTests[i].allOk }),
        vuetify
      }) as any

      // verify store getter
      expect(wrapper.vm.businessTableValid).toBe(businessTableValidTests[i].expected)

      wrapper.destroy()
    })
  }
})

describe('Amalgamating Businesses - validates component correctly', () => {
  const amalgamatingBusinessesValidTests = [
    { businessTableValid: false, isAddingAmalgamatingBusiness: false, isAddingAmalgamatingForeignBusiness: false, expected: false },
    { businessTableValid: false, isAddingAmalgamatingBusiness: false, isAddingAmalgamatingForeignBusiness: true, expected: false },
    { businessTableValid: false, isAddingAmalgamatingBusiness: true, isAddingAmalgamatingForeignBusiness: false, expected: false },
    { businessTableValid: false, isAddingAmalgamatingBusiness: true, isAddingAmalgamatingForeignBusiness: true, expected: false },
    { businessTableValid: true, isAddingAmalgamatingBusiness: false, isAddingAmalgamatingForeignBusiness: false, expected: true },
    { businessTableValid: true, isAddingAmalgamatingBusiness: false, isAddingAmalgamatingForeignBusiness: true, expected: false },
    { businessTableValid: true, isAddingAmalgamatingBusiness: true, isAddingAmalgamatingForeignBusiness: false, expected: false },
    { businessTableValid: true, isAddingAmalgamatingBusiness: true, isAddingAmalgamatingForeignBusiness: true, expected: false }
  ]

  for (let i = 0; i < amalgamatingBusinessesValidTests.length; i++) {
    it(`test ${i}`, () => {
      // NB: use shallowMount so BusinessTable doesn't affect data
      const wrapper = shallowMount(AmalgamatingBusinesses, {
        computed: {
          businessTableValid: {
            get (): boolean { return amalgamatingBusinessesValidTests[i].businessTableValid }
          }
        },
        data: () => ({
          isAddingAmalgamatingBusiness: amalgamatingBusinessesValidTests[i].isAddingAmalgamatingBusiness,
          isAddingAmalgamatingForeignBusiness: amalgamatingBusinessesValidTests[i].isAddingAmalgamatingForeignBusiness
        }),
        vuetify
      }) as any

      // call function and verify store getter
      wrapper.vm.onBusinessTableValid()
      expect(store.getAmalgamatingBusinessesValid).toBe(amalgamatingBusinessesValidTests[i].expected)

      wrapper.destroy()
    })
  }
})

describe('Amalgamating Businesses - add amalgamating business', () => {
  let wrapper: any

  beforeEach(() => {
    // initial state
    setAuthRole(store, AuthorizationRoles.PUBLIC_USER)
    store.stateModel.amalgamation.amalgamatingBusinesses = []

    wrapper = mount(AmalgamatingBusinesses, { vuetify })
  })

  afterEach(() => {
    wrapper.destroy()
  })

  it('conditionally renders the amalgamating business panel', async () => {
    // verify panel not yet rendered
    expect(wrapper.find('#add-amalgamating-business-panel').exists()).toBe(false)

    // verify Add button is enabled
    const addAmalgamatingButton = wrapper.find('#add-amalgamating-business-button')
    expect(addAmalgamatingButton.classes()).not.toContain('v-btn--disabled')

    // verify Add button and click it
    expect(addAmalgamatingButton.text()).toBe('Add an Amalgamating Company')
    await addAmalgamatingButton.trigger('click')

    // verify Add button is now disabled
    expect(addAmalgamatingButton.classes()).toContain('v-btn--disabled')

    // verify panel is now rendered
    const panel = wrapper.find('#add-amalgamating-business-panel')
    expect(panel.exists()).toBe(true)
    expect(panel.find('label').text()).toBe('Add a Company Registered in BC')
    expect(panel.text()).toContain('incorporation number of the registered BC company')
    expect(panel.text()).toContain('Company Name or Incorporation Number')

    // verify Cancel button and click it
    const cancelButton = wrapper.find('#app-cancel-btn')
    expect(cancelButton.text()).toBe('Cancel')
    await cancelButton.trigger('click')

    // verify panel is no longer rendered
    expect(wrapper.find('#add-amalgamating-business-panel').exists()).toBe(false)
  })

  it('saves an amalgamating business - Extra Pro', async () => {
    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // mock services functions
    const authSpy = vi.spyOn((AuthServices as any), 'fetchAuthInfo')
    vi.spyOn((LegalServices as any), 'fetchColinSnapshot').mockResolvedValue({
      business: {
        identifier: 'A1234567',
        legalName: 'Extra Pro Business',
        legalType: 'A',
        state: 'ACTIVE',
        jurisdiction: 'ON'
      }
    })

    // simulate saving an extra pro business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.EXTRA_PRO_A,
      name: 'Extra Pro Business',
      identifier: 'A1234567'
    })

    // verify data - extra pros are added as COLIN businesses with snapshot data
    expect(store.getAmalgamatingBusinesses.length).toBe(1)
    const business = store.getAmalgamatingBusinesses[0] as any
    expect(business.type).toBe(AmlTypes.COLIN)
    expect(business.role).toBe(AmlRoles.AMALGAMATING)
    expect(business.identifier).toBe('A1234567')
    expect(business.name).toBe('Extra Pro Business')
    expect(business.legalType).toBe(CorpTypeCd.EXTRA_PRO_A)
    expect(business.jurisdiction).toBe('ON')
    expect(business.foreignJurisdiction).toBeUndefined()

    // verify no gating flags were set (extra pros keep the foreign rule set)
    expect(business.isHistorical).toBeUndefined()
    expect(business.isNotInGoodStanding).toBeUndefined()

    // verify no auth info call (no affiliation concept for extra pros)
    expect(authSpy).not.toHaveBeenCalled()

    // verify panel is now closed
    expect(wrapper.vm.isAddingAmalgamatingBusiness).toBe(false)

    vi.resetAllMocks()
  })

  it('saves a minimal amalgamating business - Extra Pro - snapshot unauthorized', async () => {
    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // mock services functions
    vi.spyOn((LegalServices as any), 'fetchColinSnapshot').mockRejectedValue({ response: { status: 401 } })

    // simulate saving an extra pro business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.EXTRA_PRO_A,
      name: 'Extra Pro Business',
      identifier: 'A1234567'
    })

    // verify data - minimal row that the staff-only (foreign) rule will flag
    expect(store.getAmalgamatingBusinesses.length).toBe(1)
    const business = store.getAmalgamatingBusinesses[0] as any
    expect(business.type).toBe(AmlTypes.COLIN)
    expect(business.identifier).toBe('A1234567')
    expect(business.name).toBe('Extra Pro Business')
    expect(business.legalType).toBe(CorpTypeCd.EXTRA_PRO_A)
    expect(business.jurisdiction).toBeUndefined()

    // verify panel is now closed
    expect(wrapper.vm.isAddingAmalgamatingBusiness).toBe(false)

    vi.resetAllMocks()
  })

  it('doesn\'t save an amalgamating business - Extra Pro - snapshot error', async () => {
    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // mock services functions
    vi.spyOn((LegalServices as any), 'fetchColinSnapshot').mockRejectedValue({ response: { status: 404 } })

    // simulate saving an extra pro business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.EXTRA_PRO_A,
      name: 'Extra Pro Business',
      identifier: 'A1234567'
    })

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(0)

    // verify dialog is displayed
    expect(wrapper.vm.errorDialog).toBe(true)
    expect(wrapper.vm.errorDialogTitle).toBe('Something went wrong')

    vi.resetAllMocks()
  })

  it('shows not affiliated dialog for unaffiliated business - BC - non-staff', async () => {
    // set state
    setAuthRole(store, AuthorizationRoles.PUBLIC_USER)
    await Vue.nextTick()

    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // mock services functions
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({ status: 'FORBIDDEN' })
    vi.spyOn((LegalServices as any), 'fetchBusinessInfo').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchAddresses').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchFirstOrOnlyFiling').mockResolvedValue(null)

    // simulate saving a BC business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'My BC Business',
      identifier: 'BC1234567'
    })

    // verify business was NOT added to the table
    expect(store.getAmalgamatingBusinesses.length).toBe(0)

    // verify the not affiliated error dialog is displayed
    expect(wrapper.vm.errorDialog).toBe(true)
    expect(wrapper.vm.errorDialogTitle).toBe('Company Not Affiliated')

    vi.resetAllMocks()
  })

  const notAffiliatedTests = [
    { type: AmalgamationTypes.REGULAR, role: 'primary' },
    { type: AmalgamationTypes.HORIZONTAL, role: 'primary' },
    { type: AmalgamationTypes.VERTICAL, role: 'parent' }
  ]

  for (const test of notAffiliatedTests) {
    it(`names the ${test.role} company in the not affiliated dialog - ${test.type}`, () => {
      const { filingType } = store.stateModel.tombstone
      const { type } = store.stateModel.amalgamation
      store.stateModel.tombstone.filingType = FilingTypes.AMALGAMATION_APPLICATION
      store.stateModel.amalgamation.type = test.type

      wrapper.vm.showNotAffiliatedDialog()

      // restore state before verifying, so that a failure doesn't affect other tests
      store.stateModel.tombstone.filingType = filingType
      store.stateModel.amalgamation.type = type

      expect(wrapper.vm.errorDialogText).toContain('This company is not affiliated')
      expect(wrapper.vm.errorDialogText).toContain(`before setting it as the ${test.role} company.`)
    })
  }

  it('doesn\'t save an amalgamating business - BC - business not found', async () => {
    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // mock services functions
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({ status: 'NOT_FOUND' })
    vi.spyOn((LegalServices as any), 'fetchBusinessInfo').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchAddresses').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchFirstOrOnlyFiling').mockResolvedValue({})

    // simulate saving a BC business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'My BC Business',
      identifier: 'BC1234567'
    })

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(0)

    // verify dialog is displayed
    expect(wrapper.vm.errorDialog).toBe(true)
    expect(wrapper.vm.errorDialogTitle).toBe('Unable to add company')
    // expect(wrapper.vm.errorDialogText).toContain('An error occurred.')

    vi.resetAllMocks()
  })

  it('doesn\'t save an amalgamating business - BC - missing auth info', async () => {
    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // mock services functions
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchBusinessInfo').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchAddresses').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchFirstOrOnlyFiling').mockResolvedValue({})

    // simulate saving a BC business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'My BC Business',
      identifier: 'BC1234567'
    })

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(0)

    // verify dialog is displayed
    expect(wrapper.vm.errorDialog).toBe(true)
    expect(wrapper.vm.errorDialogTitle).toBe('Something went wrong')
    expect(wrapper.vm.errorDialogText).toContain('An error occurred.')

    vi.resetAllMocks()
  })

  it('doesn\'t save an amalgamating business - BC - missing business info', async () => {
    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // mock services functions
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchBusinessInfo').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchAddresses').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchFirstOrOnlyFiling').mockResolvedValue({})

    // simulate saving a BC business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'My BC Business',
      identifier: 'BC1234567'
    })

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(0)

    // verify dialog is displayed
    expect(wrapper.vm.errorDialog).toBe(true)
    expect(wrapper.vm.errorDialogTitle).toBe('Something went wrong')
    expect(wrapper.vm.errorDialogText).toContain('An error occurred.')

    vi.resetAllMocks()
  })

  it('doesn\'t save an amalgamating business - BC - missing addresses', async () => {
    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // mock services functions
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchBusinessInfo').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchAddresses').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchFirstOrOnlyFiling').mockResolvedValue({})

    // simulate saving a BC business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'My BC Business',
      identifier: 'BC1234567'
    })

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(0)

    // verify dialog is displayed
    expect(wrapper.vm.errorDialog).toBe(true)
    expect(wrapper.vm.errorDialogTitle).toBe('Something went wrong')
    expect(wrapper.vm.errorDialogText).toContain('An error occurred.')

    vi.resetAllMocks()
  })

  it('doesn\'t save an amalgamating business - BC - missing first filing', async () => {
    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // mock services functions
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchBusinessInfo').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchAddresses').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchFirstOrOnlyFiling').mockResolvedValue(null)

    // simulate saving a BC business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'My BC Business',
      identifier: 'BC1234567'
    })

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(0)

    // verify dialog is displayed
    expect(wrapper.vm.errorDialog).toBe(true)
    expect(wrapper.vm.errorDialogTitle).toBe('Something went wrong')
    expect(wrapper.vm.errorDialogText).toContain('An error occurred.')

    vi.resetAllMocks()
  })

  it('doesn\'t save a duplicate amalgamating business - Extra Pro', async () => {
    // pre-populate an extra pro business
    store.stateModel.amalgamation.amalgamatingBusinesses = [
      {
        type: AmlTypes.COLIN,
        role: AmlRoles.AMALGAMATING,
        identifier: 'A1234567',
        name: 'Extra Pro Business',
        legalType: CorpTypeCd.EXTRA_PRO_A,
        jurisdiction: 'ON'
      } as any
    ]
    expect(store.getAmalgamatingBusinesses.length).toBe(1)

    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // verify snackbar is not displayed
    expect(wrapper.vm.snackbar).toBe(false)

    // mock services functions
    vi.spyOn((LegalServices as any), 'fetchColinSnapshot').mockResolvedValue({
      business: {
        identifier: 'A1234567',
        legalName: 'Extra Pro Business',
        legalType: 'A',
        state: 'ACTIVE',
        jurisdiction: 'ON'
      }
    })

    // try to save a duplicate extra pro business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.EXTRA_PRO_A,
      name: 'Extra Pro Business',
      identifier: 'A1234567'
    })

    // verify snackbar is displayed
    expect(wrapper.vm.snackbar).toBe(true)
    expect(wrapper.vm.snackbarText).toBe('Company is already in table.')

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(1)

    // verify panel is now closed
    expect(wrapper.vm.isAddingAmalgamatingBusiness).toBe(false)

    vi.resetAllMocks()
  })

  it('save an amalgamating business - BC', async () => {
    // set state
    store.setCurrentDate('2023-01-01')
    await Vue.nextTick()

    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // mock services functions
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({
      contacts: [{ email: 'email@example.com' }]
    })
    vi.spyOn((LegalServices as any), 'fetchBusinessInfo').mockResolvedValue({
      identifier: 'BC1234567',
      legalName: 'My BC Business',
      legalType: CorpTypeCd.BC_COMPANY,
      goodStanding: true,
      adminFreeze: false,
      state: EntityStates.ACTIVE,
      stateFiling: 'mock_url',
      restorationExpiryDate: '2023-01-18'
    })
    vi.spyOn((LegalServices as any), 'fetchAddresses').mockResolvedValue({
      registeredOffice: { mailingAddress: { streetAddress: '123 Main St' } }
    })
    vi.spyOn((LegalServices as any), 'fetchFirstOrOnlyFiling').mockResolvedValue({
      isFutureEffective: false,
      status: FilingStatus.COMPLETED
    })
    // in this case, return a promise so that ".catch()" is defined on the implementation
    vi.spyOn((LegalServices as any), 'fetchFiling').mockResolvedValue({
      restoration: { type: RestorationTypes.FULL }
    })

    // simulate saving a BC business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'My BC Business',
      identifier: 'BC1234567'
    })

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(1)
    const business = store.getAmalgamatingBusinesses[0] as any
    expect(business.type).toBe(AmlTypes.LEAR)
    expect(business.role).toBe(AmlRoles.AMALGAMATING)
    expect(business.identifier).toBe('BC1234567')
    expect(business.name).toBe('My BC Business')
    expect(business.authInfo.contacts[0].email).toBe('email@example.com')
    expect(business.legalType).toBe(CorpTypeCd.BC_COMPANY)
    expect(business.addresses.registeredOffice.mailingAddress.streetAddress).toBe('123 Main St')
    expect(business.isNotInGoodStanding).toBe(false)
    expect(business.isFrozen).toBe(false)
    expect(business.isFutureEffective).toBe(false)
    expect(business.isPendingFiling).toBe(false)
    expect(business.isLimitedRestoration).toBe(false)
    expect(business.isHistorical).toBe(false)

    // verify panel is now closed
    expect(wrapper.vm.isAddingAmalgamatingBusiness).toBe(false)

    vi.resetAllMocks()
  })

  it('doesn\'t save a duplicate amalgamating business - BC', async () => {
    // pre-populate a BC business
    store.stateModel.amalgamation.amalgamatingBusinesses = [
      {
        // this is the minimum data needed
        type: AmlTypes.LEAR,
        role: AmlRoles.AMALGAMATING,
        identifier: 'BC1234567'
      }
    ]
    expect(store.getAmalgamatingBusinesses.length).toBe(1)

    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // verify snackbar is not displayed
    expect(wrapper.vm.snackbar).toBe(false)

    // mock services functions
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({
      contacts: [{ email: 'email@example.com' }]
    })
    vi.spyOn((LegalServices as any), 'fetchBusinessInfo').mockResolvedValue({
      identifier: 'BC1234567',
      legalName: 'My BC Business',
      legalType: CorpTypeCd.BC_COMPANY,
      goodStanding: true,
      adminFreeze: false,
      state: EntityStates.ACTIVE,
      stateFiling: 'mock_url',
      restorationExpiryDate: '2023-01-18'
    })
    vi.spyOn((LegalServices as any), 'fetchAddresses').mockResolvedValue({
      registeredOffice: { mailingAddress: { streetAddress: '123 Main St' } }
    })
    vi.spyOn((LegalServices as any), 'fetchFirstOrOnlyFiling').mockResolvedValue({
      isFutureEffective: false,
      status: FilingStatus.COMPLETED
    })
    // in this case, return a promise so that ".catch()" is defined on the implementation
    vi.spyOn((LegalServices as any), 'fetchFiling').mockResolvedValue({
      restoration: { type: RestorationTypes.FULL }
    })

    // try to save a duplicate BC business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'My BC Business',
      identifier: 'BC1234567'
    })

    // verify snackbar is displayed
    expect(wrapper.vm.snackbar).toBe(true)
    expect(wrapper.vm.snackbarText).toBe('Company is already in table.')

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(1)

    // verify panel is now closed
    expect(wrapper.vm.isAddingAmalgamatingBusiness).toBe(false)
  })
})

describe('Amalgamating Businesses - add amalgamating COLIN business', () => {
  let wrapper: any

  const COLIN_SNAPSHOT = {
    business: {
      identifier: 'BC7654321',
      legalName: 'Colin Business Ltd',
      legalType: 'BC',
      state: 'ACTIVE',
      goodStanding: true,
      adminFreeze: false,
      hasFutureEffectiveFiling: false
    },
    offices: {
      registeredOffice: {
        mailingAddress: { streetAddress: '123 Colin St' },
        deliveryAddress: { streetAddress: '123 Colin St' }
      }
    }
  }

  beforeEach(() => {
    // initial state
    setAuthRole(store, AuthorizationRoles.PUBLIC_USER)
    store.stateModel.amalgamation.amalgamatingBusinesses = []

    wrapper = mount(AmalgamatingBusinesses, { vuetify })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    wrapper.destroy()
  })

  it('saves a COLIN business - snapshot success', async () => {
    // mock feature released + services functions
    vi.spyOn(FeatureFlags, 'IsFeatureReleased').mockImplementation(
      name => (name === 'amalgamation-colin-businesses')
    )
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({ contacts: [{ email: 'colin@example.com' }] })
    vi.spyOn((LegalServices as any), 'fetchColinSnapshot').mockResolvedValue(COLIN_SNAPSHOT)

    // open panel
    await wrapper.setData({ isAddingAmalgamatingBusiness: true })

    // simulate saving a COLIN business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'Colin Business Ltd',
      identifier: 'BC7654321',
      modernized: false
    })

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(1)
    const business = store.getAmalgamatingBusinesses[0] as any
    expect(business.type).toBe(AmlTypes.COLIN)
    expect(business.role).toBe(AmlRoles.AMALGAMATING)
    expect(business.identifier).toBe('BC7654321')
    expect(business.name).toBe('Colin Business Ltd')
    expect(business.legalType).toBe('BC')
    expect(business.authInfo).toEqual({ contacts: [{ email: 'colin@example.com' }] })
    expect(business.addresses).toEqual(COLIN_SNAPSHOT.offices)
    expect(business.isNotInGoodStanding).toBe(false)
    expect(business.isFrozen).toBe(false)
    expect(business.isFutureEffective).toBe(false)
    expect(business.isHistorical).toBe(false)

    // verify panel is now closed
    expect(wrapper.vm.isAddingAmalgamatingBusiness).toBe(false)
  })

  it('flags a null goodStanding as not in good standing', async () => {
    // mock feature released + services functions
    vi.spyOn(FeatureFlags, 'IsFeatureReleased').mockReturnValue(true)
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchColinSnapshot').mockResolvedValue({
      ...COLIN_SNAPSHOT,
      business: { ...COLIN_SNAPSHOT.business, goodStanding: null }
    })

    // simulate saving a COLIN business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'Colin Business Ltd',
      identifier: 'BC7654321',
      modernized: false
    })

    // verify data
    const business = store.getAmalgamatingBusinesses[0] as any
    expect(business.isNotInGoodStanding).toBe(true)
  })

  it('saves a minimal COLIN business - snapshot unauthorized', async () => {
    // mock feature released + services functions
    vi.spyOn(FeatureFlags, 'IsFeatureReleased').mockReturnValue(true)
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({ status: 'FORBIDDEN' })
    vi.spyOn((LegalServices as any), 'fetchColinSnapshot').mockRejectedValue({ response: { status: 401 } })

    // simulate saving a COLIN business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'Colin Business Ltd',
      identifier: 'BC7654321',
      modernized: false
    })

    // verify data - minimal row that the Not Affiliated rule will flag
    expect(store.getAmalgamatingBusinesses.length).toBe(1)
    const business = store.getAmalgamatingBusinesses[0] as any
    expect(business.type).toBe(AmlTypes.COLIN)
    expect(business.identifier).toBe('BC7654321')
    expect(business.name).toBe('Colin Business Ltd')
    expect(business.legalType).toBe(CorpTypeCd.BC_COMPANY)
    expect(business.addresses).toBeUndefined()
    expect(business.authInfo).toBeUndefined()
  })

  it('falls through to the LEAR flow when the snapshot reports 404', async () => {
    // mock feature released + services functions (COLIN snapshot 404s; LEAR flow succeeds)
    vi.spyOn(FeatureFlags, 'IsFeatureReleased').mockReturnValue(true)
    vi.spyOn((LegalServices as any), 'fetchColinSnapshot').mockRejectedValue({ response: { status: 404 } })
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({ contacts: [] })
    vi.spyOn((LegalServices as any), 'fetchBusinessInfo').mockResolvedValue({
      identifier: 'BC7654321',
      legalName: 'Migrated Business Ltd',
      legalType: CorpTypeCd.BC_COMPANY,
      state: EntityStates.ACTIVE,
      goodStanding: true
    })
    vi.spyOn((LegalServices as any), 'fetchAddresses').mockResolvedValue({})
    vi.spyOn((LegalServices as any), 'fetchFirstTask').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchFirstOrOnlyFiling').mockResolvedValue({ status: FilingStatus.COMPLETED })

    // simulate saving a business that Solr still reports as not modernized
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'Migrated Business Ltd',
      identifier: 'BC7654321',
      modernized: false
    })

    // verify data - the business was added down the LEAR path
    expect(store.getAmalgamatingBusinesses.length).toBe(1)
    const business = store.getAmalgamatingBusinesses[0] as any
    expect(business.type).toBe(AmlTypes.LEAR)
    expect(business.name).toBe('Migrated Business Ltd')
  })

  it('doesn\'t save a COLIN business - snapshot error', async () => {
    // mock feature released + services functions
    vi.spyOn(FeatureFlags, 'IsFeatureReleased').mockReturnValue(true)
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchColinSnapshot').mockRejectedValue({ response: { status: 500 } })

    // simulate saving a COLIN business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'Colin Business Ltd',
      identifier: 'BC7654321',
      modernized: false
    })

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(0)

    // verify dialog is displayed
    expect(wrapper.vm.errorDialog).toBe(true)
    expect(wrapper.vm.errorDialogTitle).toBe('Something went wrong')
  })

  it('ignores the COLIN path when the feature is not released', async () => {
    // NB - IsFeatureReleased is not mocked, so the default flag value (no features) applies
    const colinSpy = vi.spyOn((LegalServices as any), 'fetchColinSnapshot')
    vi.spyOn((AuthServices as any), 'fetchAuthInfo').mockResolvedValue({ status: 'NOT_FOUND' })
    vi.spyOn((LegalServices as any), 'fetchBusinessInfo').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchAddresses').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchFirstTask').mockResolvedValue(null)
    vi.spyOn((LegalServices as any), 'fetchFirstOrOnlyFiling').mockResolvedValue(null)

    // simulate saving a COLIN business
    await wrapper.vm.saveAmalgamatingBusiness({
      legalType: CorpTypeCd.BC_COMPANY,
      name: 'Colin Business Ltd',
      identifier: 'BC7654321',
      modernized: false
    })

    // verify data - today's dead-end dialog
    expect(colinSpy).not.toHaveBeenCalled()
    expect(store.getAmalgamatingBusinesses.length).toBe(0)
    expect(wrapper.vm.errorDialog).toBe(true)
    expect(wrapper.vm.errorDialogTitle).toBe('Unable to add company')
  })
})

describe('Amalgamating Businesses - add amalgamating foreign business', () => {
  let wrapper: any

  beforeEach(() => {
    // initial state
    setAuthRole(store, AuthorizationRoles.STAFF)
    store.stateModel.amalgamation.amalgamatingBusinesses = []

    wrapper = mount(AmalgamatingBusinesses, { vuetify })
  })

  afterEach(() => {
    wrapper.destroy()
  })

  it('conditionally renders the foreign business panel', async () => {
    // verify panel not yet rendered
    expect(wrapper.find('#add-foreign-business-panel').exists()).toBe(false)

    // verify Add buttons
    const addAmalgamatingButton = wrapper.find('#add-amalgamating-business-button')
    const addForeignButton = wrapper.find('#add-foreign-business-button')
    expect(addAmalgamatingButton.classes()).not.toContain('v-btn--disabled')
    expect(addForeignButton.classes()).not.toContain('v-btn--disabled')

    // verify Add Foreign button and click it
    expect(addForeignButton.text()).toBe('Add an Amalgamating Foreign Company')
    await addForeignButton.trigger('click')

    // verify Add buttons are now disabled
    expect(addAmalgamatingButton.classes()).toContain('v-btn--disabled')
    expect(addForeignButton.classes()).toContain('v-btn--disabled')

    // verify panel is now rendered
    expect(wrapper.find('#add-foreign-business-panel').exists()).toBe(true)

    // verify Save button
    const saveButton = wrapper.find('#save-foreign-business-button')
    expect(saveButton.text()).toBe('Add')

    // verify Cancel button and click it
    const cancelButton = wrapper.find('#cancel-foreign-business-button')
    expect(cancelButton.text()).toBe('Cancel')
    await cancelButton.trigger('click')

    // verify panel is no longer rendered
    expect(wrapper.find('#add-foreign-business-panel').exists()).toBe(false)
  })

  it('saves a foreign business', async () => {
    // open panel
    await wrapper.setData({ isAddingAmalgamatingForeignBusiness: true })

    // simulate form data
    await wrapper.setData({
      isCan: true,
      jurisdiction: { text: 'United States', value: 'US' },
      legalName: 'Foreign Business',
      identifier: ''
    })

    // simulate Save button action
    await wrapper.vm.saveAmalgamatingForeignBusiness()

    // verify validation - should require identifier
    expect(wrapper.vm.isForeignBusinessValid).toBe(false)

    await wrapper.setData({
      isCan: true,
      jurisdiction: { text: 'Alberta', value: 'AB' },
      legalName: '',
      identifier: 'ABC-123'
    })

    // simulate Save button action
    wrapper.vm.saveAmalgamatingForeignBusiness()

    // verify validation - should require legal name
    expect(wrapper.vm.isForeignBusinessValid).toBe(false)

    await wrapper.setData({
      isCan: true,
      jurisdiction: { text: 'Alberta', value: 'AB' },
      legalName: 'Foreign Business',
      identifier: 'ABC-123'
    })

    // simulate Save button action
    wrapper.vm.saveAmalgamatingForeignBusiness()

    // verify validation
    expect(wrapper.vm.isForeignBusinessValid).toBe(true)

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(1)
    const business = store.getAmalgamatingBusinesses[0] as any
    expect(business.type).toBe(AmlTypes.FOREIGN)
    expect(business.role).toBe(AmlRoles.AMALGAMATING)
    expect(business.foreignJurisdiction).toEqual({ country: 'CA', region: 'AB' })
    expect(business.legalName).toBe('Foreign Business')
    expect(business.identifier).toBe('ABC-123')

    // verify panel is now closed
    expect(wrapper.vm.isAddingAmalgamatingForeignBusiness).toBe(false)
  })

  it('saves a foreign business - federal jurisdiction', async () => {
    // open panel
    await wrapper.setData({ isAddingAmalgamatingForeignBusiness: true })

    // simulate form data with a federal jurisdiction selection
    await wrapper.setData({
      isCan: true,
      jurisdiction: { text: 'Federal', value: JurisdictionLocation.FD },
      legalName: 'Federal Foreign Business',
      identifier: 'FED-123'
    })

    // simulate Save button action
    wrapper.vm.saveAmalgamatingForeignBusiness()

    // verify validation
    expect(wrapper.vm.isForeignBusinessValid).toBe(true)

    // verify 'FD' was converted to 'FEDERAL'
    expect(store.getAmalgamatingBusinesses.length).toBe(1)
    const business = store.getAmalgamatingBusinesses[0] as any
    expect(business.foreignJurisdiction).toEqual({ country: 'CA', region: 'FEDERAL' })

    // verify panel is now closed
    expect(wrapper.vm.isAddingAmalgamatingForeignBusiness).toBe(false)
  })

  it('saves a foreign business in a US state jurisdiction', async () => {
    await wrapper.setData({ isAddingAmalgamatingForeignBusiness: true })
    await wrapper.setData({
      isCan: false,
      jurisdiction: { group: 1, text: 'California', value: 'CA' },
      legalName: 'US Business',
      identifier: 'US-123'
    })

    wrapper.vm.saveAmalgamatingForeignBusiness()

    expect(wrapper.vm.isForeignBusinessValid).toBe(true)
    expect(store.getAmalgamatingBusinesses[0].foreignJurisdiction).toEqual({
      country: JurisdictionLocation.US,
      region: 'CA'
    })
  })

  it('doesn\'t save a duplicate foreign business', async () => {
    // pre-populate a foreign business
    store.stateModel.amalgamation.amalgamatingBusinesses = [
      {
        type: AmlTypes.FOREIGN,
        role: AmlRoles.AMALGAMATING,
        foreignJurisdiction: { country: 'CA', region: 'AB' },
        legalName: 'Foreign Business',
        identifier: 'ABC-123'
      }
    ]
    expect(store.getAmalgamatingBusinesses.length).toBe(1)

    // open panel
    await wrapper.setData({ isAddingAmalgamatingForeignBusiness: true })

    // simulate form data
    await wrapper.setData({
      isCan: true,
      jurisdiction: { text: 'Alberta', value: 'AB' },
      legalName: 'Foreign Business',
      identifier: 'ABC-123'
    })

    // verify snackbar is not displayed
    expect(wrapper.vm.snackbar).toBe(false)

    // try to save a duplicate foreign business
    wrapper.vm.saveAmalgamatingForeignBusiness()

    // verify snackbar is displayed
    expect(wrapper.vm.snackbar).toBe(true)
    expect(wrapper.vm.snackbarText).toBe('Company is already in table.')

    // verify data
    expect(store.getAmalgamatingBusinesses.length).toBe(1)

    // verify panel is still open
    expect(wrapper.vm.isAddingAmalgamatingForeignBusiness).toBe(true)
  })

  it('applies foreign business business legal name rules', async () => {
    // open panel
    await wrapper.find('#add-foreign-business-button').trigger('click')

    const legalName = wrapper.find('#foreign-business-legal-name')

    // verify empty legal name
    await legalName.setValue('')
    await legalName.trigger('change')
    expect(wrapper.find('.v-messages__message').text()).toBe('Full legal name is required')

    // verify legal name too short
    await legalName.setValue('xx')
    await legalName.trigger('change')
    expect(wrapper.find('.v-messages__message').text()).toBe('Must be at least 3 characters')

    // verify legal name too long
    await legalName.setValue('x'.repeat(151))
    await legalName.trigger('change')
    expect(wrapper.find('.v-messages__message').text()).toBe('Cannot exceed 150 characters')

    // verify valid legal name (max length)
    await legalName.setValue('x'.repeat(150))
    await legalName.trigger('change')
    expect(wrapper.find('.v-messages__message').exists()).toBe(false)
  })

  it('applies foreign business corp number rules', async () => {
    // open panel
    await wrapper.find('#add-foreign-business-button').trigger('click')

    const identifier = wrapper.find('#foreign-business-corp-number')

    // verify empty corp number - MRAS
    await wrapper.setData({ isMrasJurisdiction: true })
    await identifier.setValue('')
    await identifier.trigger('change')
    expect(wrapper.find('.v-messages__message').text()).toBe('Corporate number is required')

    // verify empty corp number - non-MRAS jurisdiction
    await wrapper.setData({ isMrasJurisdiction: false })
    await identifier.setValue('')
    await identifier.trigger('change')
    expect(wrapper.find('.v-messages__message').text()).toBe('Corporate number is required')

    // verify invalid corp number - MRAS jurisdiction
    await wrapper.setData({ isMrasJurisdiction: true })
    await identifier.setValue('+++')
    await identifier.trigger('change')
    expect(wrapper.find('.v-messages__message').text()).toBe('Corporate number may only contain letters, numbers, and hyphens')

    // verify corp number too short
    await identifier.setValue('xx')
    await identifier.trigger('change')
    expect(wrapper.find('.v-messages__message').text()).toBe('Must be at least 3 characters')

    // verify corp number too long
    await identifier.setValue('x'.repeat(41))
    await identifier.trigger('change')
    expect(wrapper.find('.v-messages__message').text()).toBe('Cannot exceed 40 characters')

    // verify valid corp number (max length)
    await identifier.setValue('x'.repeat(40))
    await identifier.trigger('change')
    expect(wrapper.find('.v-messages__message').exists()).toBe(false)
  })

  it('handles foreign business business jurisdiction changes', async () => {
    // open panel
    await wrapper.find('#add-foreign-business-button').trigger('click')

    // simulate change action with null jurisdiction
    wrapper.vm.onJurisdictionChange(null)
    expect(wrapper.vm.jurisdictionErrorMessage).toBe('Home jurisdiction is required')

    // simulate change action with Canadian MRAS jurisdiction
    wrapper.vm.onJurisdictionChange({ group: 0, text: 'Alberta', value: 'AB' })
    expect(wrapper.vm.jurisdictionErrorMessage).toBe('')
    expect(wrapper.vm.isCan).toBe(true)
    expect(wrapper.vm.isMrasJurisdiction).toBe(true)

    // simulate change action with Canadian non-MRAS jurisdiction
    wrapper.vm.onJurisdictionChange({ group: 0, text: 'Nunavut', value: 'NU' })
    expect(wrapper.vm.jurisdictionErrorMessage).toBe('')
    expect(wrapper.vm.isCan).toBe(true)
    expect(wrapper.vm.isMrasJurisdiction).toBe(false)

    // simulate change action with international jurisdiction
    wrapper.vm.onJurisdictionChange({ group: 1, text: 'United States', value: 'US' })
    expect(wrapper.vm.jurisdictionErrorMessage).toBe('')
    expect(wrapper.vm.isCan).toBe(false)
    expect(wrapper.vm.isMrasJurisdiction).toBe(false)
  })
})
