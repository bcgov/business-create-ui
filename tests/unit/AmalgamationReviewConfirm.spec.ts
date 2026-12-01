import { shallowWrapperFactory } from '../vitest-wrapper-factory'
import { AmalgamationReviewConfirm } from '@/views'
import AmalgamationStatement from '@/components/Amalgamation/AmalgamationStatement.vue'
import BusinessTableSummary from '@/components/Amalgamation/BusinessTableSummary.vue'
import CardHeader from '@/components/common/CardHeader.vue'
import { CourtOrderPoa } from '@bcrs-shared-components/court-order-poa'
import EffectiveDateTime from '@/components/common/EffectiveDateTime.vue'
import ListShareClass from '@/components/common/ListShareClass.vue'
import ListPeopleAndRoles from '@/components/common/ListPeopleAndRoles.vue'
import SummaryDefineCompany from '@/components/common/SummaryDefineCompany.vue'
import { DocumentDelivery } from '@bcrs-shared-components/document-delivery'
import Certify from '@/components/common/Certify.vue'
import FolioNumber from '@/components/common/FolioNumber.vue'
import StaffPayment from '@/components/common/StaffPayment.vue'
import { AmalgamationTypes, FilingTypes } from '@bcrs-shared-components/enums'
import ListResolutions from '@/components/common/ListResolutions.vue'
import { AuthorizationRoles } from '@/enums'
import { createPinia, setActivePinia } from 'pinia'
import { useStore } from '@/store/store'
import { setAuthRole } from '../set-auth-role'

setActivePinia(createPinia())
const store = useStore()

// Test Case Data
const amalgamationBusinessInfo = [
  {
    entityType: 'BEN'
  },
  {
    entityType: 'BC'
  },
  {
    entityType: 'ULC'
  },
  {
    entityType: 'CC'
  }
]

for (const test of amalgamationBusinessInfo) {
  describe(`Amalgamation-Regular Review Confirm for a ${test.entityType} as Staff`, () => {
    let wrapper: any

    beforeAll(() => {
      wrapper = shallowWrapperFactory(
        AmalgamationReviewConfirm,
        null,
        {
          amalgamation: { type: AmalgamationTypes.REGULAR },
          entityType: test.entityType,
          tombstone: {
            filingType: FilingTypes.AMALGAMATION_APPLICATION,
            authorizedActions: []
          }
        },
        null,
        null
      )
      setAuthRole(store, AuthorizationRoles.STAFF)
    })

    afterAll(() => {
      wrapper.destroy()
    })

    it('renders the page', () => {
      expect(wrapper.find('#amalgamation-review-confirm').exists()).toBe(true)
    })

    it('displays Review and Confirm section', async () => {
      const section = wrapper.findAll('section').at(0)
      expect(section.find('header h2').text()).toBe('Review and Confirm')
      expect(section.find('p').text()).toContain('Review the information in your application.')
      expect(section.find('p').text()).toContain('If you need to change or complete anything, return to the step')

      // verify amalgamation application vcard
      let vcard = section.find('#company-summary-vcard')
      expect(vcard.findComponent(CardHeader).attributes('label')).toBe('Amalgamation Information')
      expect(vcard.findComponent(SummaryDefineCompany).exists()).toBe(true)

      // verify amalgamating businesses information vcard
      vcard = section.find('#amalgamating-businesses-information-vcard')
      expect(vcard.findComponent(CardHeader).attributes('label')).toBe('Amalgamating Businesses Information')
      expect(vcard.findComponent(BusinessTableSummary).exists()).toBe(true)

      // verify people and roles vcard
      vcard = section.find('#people-and-roles-vcard')
      expect(vcard.findComponent(CardHeader).attributes('label')).toBe('People and Roles')
      expect(vcard.findComponent(ListPeopleAndRoles).exists()).toBe(true)

      // verify share structure vcard
      vcard = section.find('#share-structure-vcard')
      expect(vcard.findComponent(CardHeader).attributes('label')).toBe('Share Structure')
      expect(vcard.findComponent(ListShareClass).exists()).toBe(true)
      expect(vcard.findComponent(ListResolutions).exists()).toBe(true)
    })

    it('displays Amalgamation Date and Time section', () => {
      const section = wrapper.findAll('section').at(1)
      expect(section.find('header h2').text()).toBe('Amalgamation Date and Time')
      expect(section.find('p').text()).toContain('Select the Date and Time of amalgamation for your business.')
      expect(section.findComponent(EffectiveDateTime).exists()).toBe(true)
    })

    it('displays Document Delivery section', () => {
      const section = wrapper.findAll('section').at(2)
      expect(section.find('header h2').text()).toBe('Document Delivery')
      expect(section.find('p').text()).toContain('Copies of the amalgamation documents will be sent')
      expect(section.find('p').text()).toContain('to the email addresses listed below.')
      expect(section.findComponent(DocumentDelivery).exists()).toBe(true)
    })

    it('does not display Folio Number section for staff', () => {
      const section = wrapper.find('#folio-number-section')
      expect(section.exists()).toBe(false)
    })

    it('displays Amalgamation Statement section', () => {
      const section = wrapper.findAll('section').at(3)
      expect(section.find('header h2').text()).toBe('Amalgamation Statement')
      expect(section.findComponent(AmalgamationStatement).exists()).toBe(true)
    })

    it('displays Court Order and Plan of Arrangement section for staff', () => {
      const section = wrapper.findAll('section').at(4)
      expect(section.find('header h2').text()).toBe('Court Order and Plan of Arrangement')
      expect(section.find('p').text()).toContain('If this filing is pursuant to a court order,')
      expect(section.find('p').text()).toContain('enter the court order number.')
      expect(section.findComponent(CourtOrderPoa).exists()).toBe(true)
    })

    it('displays Authorization section', () => {
      const section = wrapper.findAll('section').at(6)
      expect(section.find('header h2').text()).toBe('Certify')
      expect(section.find('header p').text()).toContain("Certify the completing party's authorization")
      expect(section.findComponent(Certify).exists()).toBe(true)
    })

    it('displays Completing Party section for staff', () => {
      const section = wrapper.find('#completing-party-section')
      expect(section.exists()).toBe(true)
      expect(section.find('header h2').text()).toBe('Completing Party')
    })

    it('displays Staff Payment section for staff', () => {
      const section = wrapper.findAll('section').at(7)
      expect(section.find('header h2').text()).toBe('Staff Payment')
      expect(section.findComponent(StaffPayment).exists()).toBe(true)
    })
  })

  describe(`Amalgamation-Short Review Confirm for a ${test.entityType} as Regular user`, () => {
    let wrapper: any

    beforeAll(() => {
      wrapper = shallowWrapperFactory(
        AmalgamationReviewConfirm,
        null,
        {
          amalgamation: { type: AmalgamationTypes.HORIZONTAL },
          entityType: test.entityType,
          tombstone: {
            filingType: FilingTypes.AMALGAMATION_APPLICATION,
            authorizedActions: []
          }
        },
        null,
        null
      )
    })

    afterAll(() => {
      wrapper.destroy()
    })

    it('renders the page', () => {
      expect(wrapper.find('#amalgamation-review-confirm').exists()).toBe(true)
    })

    it('displays Review and Confirm section', async () => {
      const section = wrapper.findAll('section').at(0)
      expect(section.find('header h2').text()).toBe('Review and Confirm')
      expect(section.find('p').text()).toContain('Review the information in your application.')
      expect(section.find('p').text()).toContain('If you need to change or complete anything, return to the step')

      // verify amalgamation application vcard
      let vcard = section.find('#company-summary-vcard')
      expect(vcard.findComponent(CardHeader).attributes('label')).toBe('Amalgamation Information')
      expect(vcard.findComponent(SummaryDefineCompany).exists()).toBe(true)

      // verify amalgamating businesses information vcard
      vcard = section.find('#amalgamating-businesses-information-vcard')
      expect(vcard.findComponent(CardHeader).attributes('label')).toBe('Amalgamating Businesses Information')
      expect(vcard.findComponent(BusinessTableSummary).exists()).toBe(true)

      // verify people and roles vcard
      vcard = section.find('#people-and-roles-vcard')
      expect(vcard.findComponent(CardHeader).attributes('label')).toBe('People and Roles')
      expect(vcard.findComponent(ListPeopleAndRoles).exists()).toBe(true)

      // verify share structure vcard
      vcard = section.find('#share-structure-vcard')
      expect(vcard.findComponent(CardHeader).attributes('label')).toBe('Share Structure')
      expect(vcard.findComponent(ListShareClass).exists()).toBe(true)
      expect(vcard.findComponent(ListResolutions).exists()).toBe(true)
    })

    it('displays Amalgamation Date and Time section', () => {
      const section = wrapper.findAll('section').at(1)
      expect(section.find('header h2').text()).toBe('Amalgamation Date and Time')
      expect(section.find('p').text()).toContain('Select the Date and Time of amalgamation for your business.')
      expect(section.findComponent(EffectiveDateTime).exists()).toBe(true)
    })

    it('displays Document Delivery section', () => {
      const section = wrapper.findAll('section').at(2)
      expect(section.find('header h2').text()).toBe('Document Delivery')
      expect(section.find('p').text()).toContain('Copies of the amalgamation documents will be sent')
      expect(section.find('p').text()).toContain('to the email addresses listed below.')
      expect(section.findComponent(DocumentDelivery).exists()).toBe(true)
    })

    it('displays Folio Number section for non-staff', () => {
      const section = wrapper.findAll('section').at(3)
      expect(section.find('header h2').text()).toBe('Folio or Reference Number for this Filing')
      expect(section.find('p').text()).toContain('Enter the folio or reference number you want to use')
      expect(section.findComponent(FolioNumber).exists()).toBe(true)
    })

    it('displays Amalgamation Statement section', () => {
      const section = wrapper.findAll('section').at(4)
      expect(section.find('header h2').text()).toBe('Amalgamation Statement')
      expect(section.find('p').text()).toContain('Please indicate the statement applicable to this amalgamation.')
      expect(section.findComponent(AmalgamationStatement).exists()).toBe(true)
    })

    it('does not display Court Order/POA section for non-staff', () => {
      const section = wrapper.find('#court-order-poa-section')
      expect(section.exists()).toBe(false)
    })

    it('displays Authorization section', () => {
      const section = wrapper.findAll('section').at(5)
      expect(section.find('header h2').text()).toBe('Certify')
      expect(section.find('header p').text()).toContain('Certify your authorization to complete and submit')
      expect(section.findComponent(Certify).exists()).toBe(true)
    })

    it('does not display Completing Party section for non-staff', () => {
      expect(wrapper.find('#completing-party-section').exists()).toBe(false)
    })

    it('does not display Staff Payment section for non-staff', () => {
      const section = wrapper.find('#staff-payment-section')
      expect(section.exists()).toBe(false)
    })
  })
}

describe('Amalgamation Review Confirm — "Other" currency notice', () => {
  const buildWrapper = (shareClasses: any[]) => shallowWrapperFactory(
    AmalgamationReviewConfirm,
    null,
    {
      amalgamation: { type: AmalgamationTypes.REGULAR },
      entityType: 'BEN',
      tombstone: {
        filingType: FilingTypes.AMALGAMATION_APPLICATION,
        authorizedActions: []
      },
      createShareStructureStep: { valid: true, shareClasses }
    },
    null,
    null
  )

  it('shows the notice when a share class uses "OTHER" currency', () => {
    const wrapper = buildWrapper([
      { name: 'Class A', currency: 'OTHER', currencyAdditional: 'Bitcoin', hasRightsOrRestrictions: false }
    ])
    expect(wrapper.find('#other-currency-notice').exists()).toBe(true)
    wrapper.destroy()
  })

  it('shows the notice when a share series uses "OTHER" currency', () => {
    const wrapper = buildWrapper([
      {
        name: 'Class A',
        currency: 'CAD',
        hasRightsOrRestrictions: false,
        series: [{ name: 'Series 1', currency: 'OTHER', hasRightsOrRestrictions: false }]
      }
    ])
    expect(wrapper.find('#other-currency-notice').exists()).toBe(true)
    wrapper.destroy()
  })

  it('does not show the notice when no share class or series uses "OTHER" currency', () => {
    const wrapper = buildWrapper([
      { name: 'Class A', currency: 'CAD', hasRightsOrRestrictions: false },
      { name: 'Class B', currency: 'USD', hasRightsOrRestrictions: false }
    ])
    expect(wrapper.find('#other-currency-notice').exists()).toBe(false)
    wrapper.destroy()
  })

  it('does not show the notice when there are no share classes', () => {
    const wrapper = buildWrapper([])
    expect(wrapper.find('#other-currency-notice').exists()).toBe(false)
    wrapper.destroy()
  })
})

describe('Amalgamation Review Confirm — short-form error highlighting', () => {
  const buildWrapper = (stateOverrides: any) => shallowWrapperFactory(
    AmalgamationReviewConfirm,
    null,
    {
      amalgamation: { type: AmalgamationTypes.VERTICAL },
      entityType: 'BC',
      tombstone: {
        filingType: FilingTypes.AMALGAMATION_APPLICATION,
        authorizedActions: []
      },
      ...stateOverrides
    },
    null,
    null
  )

  it('flags an incomplete adopted share structure', () => {
    const wrapper = buildWrapper({ createShareStructureStep: { valid: false, shareClasses: [] } })
    expect(wrapper.vm.showErrorSummary).toBe(true)
    wrapper.destroy()
  })

  it('accepts a complete adopted share structure (step validity is not used)', () => {
    const wrapper = buildWrapper({
      createShareStructureStep: {
        valid: false,
        shareClasses: [{ name: 'Class A Shares', hasMaximumShares: false, hasParValue: false, series: [] }]
      }
    })
    expect(wrapper.vm.showErrorSummary).toBe(false)
    wrapper.destroy()
  })

  it('shows the unfinished-step message when the amalgamating businesses table is invalid', () => {
    const wrapper = buildWrapper({
      amalgamation: { type: AmalgamationTypes.VERTICAL, amalgamatingBusinessesValid: false }
    })
    const message = wrapper.find('.amalgamating-businesses-invalid-message')
    expect(message.exists()).toBe(true)
    expect(message.text()).toContain('This step is unfinished.')
    expect(message.text()).toContain('Return to this step to finish it')
    wrapper.destroy()
  })

  it('hides the message when the amalgamating businesses table is valid and confirmed', () => {
    const wrapper = buildWrapper({
      amalgamation: {
        type: AmalgamationTypes.VERTICAL,
        amalgamatingBusinessesValid: true,
        amalgamatingBusinessesConfirmed: true
      }
    })
    expect(wrapper.find('.amalgamating-businesses-invalid-message').exists()).toBe(false)
    wrapper.destroy()
  })

  it('shows the unfinished-step message when businesses are valid but not confirmed', () => {
    const wrapper = buildWrapper({
      amalgamation: {
        type: AmalgamationTypes.VERTICAL,
        amalgamatingBusinessesValid: true,
        amalgamatingBusinessesConfirmed: false
      }
    })
    expect(wrapper.find('.amalgamating-businesses-invalid-message').exists()).toBe(true)
    wrapper.destroy()
  })

  it('hides the Confirm Businesses row when not confirmed', () => {
    const wrapper = buildWrapper({
      amalgamation: {
        type: AmalgamationTypes.VERTICAL,
        amalgamatingBusinessesValid: true,
        amalgamatingBusinessesConfirmed: false
      }
    })
    expect(wrapper.find('#confirm-businesses-summary').exists()).toBe(false)
    wrapper.destroy()
  })

  it('shows the Confirm Businesses row when confirmed', () => {
    const wrapper = buildWrapper({
      amalgamation: {
        type: AmalgamationTypes.VERTICAL,
        amalgamatingBusinessesValid: true,
        amalgamatingBusinessesConfirmed: true
      }
    })
    const row = wrapper.find('#confirm-businesses-summary')
    expect(row.exists()).toBe(true)
    expect(row.text()).toContain('Business Corporations Act')
    wrapper.destroy()
  })

  it('shows the Confirm row and the error state together when confirmed but businesses are invalid', () => {
    const wrapper = buildWrapper({
      amalgamation: {
        type: AmalgamationTypes.VERTICAL,
        amalgamatingBusinessesValid: false,
        amalgamatingBusinessesConfirmed: true
      }
    })
    expect(wrapper.find('#confirm-businesses-summary').exists()).toBe(true)
    expect(wrapper.find('.amalgamating-businesses-invalid-message').exists()).toBe(true)
    wrapper.destroy()
  })
})
