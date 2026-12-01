<template>
  <div id="amalgamation-review-confirm">
    <!-- Review and Confirm -->
    <section class="mt-10">
      <header>
        <h2>Review and Confirm</h2>
        <p class="mt-4">
          Review the information in your application. If you need to change or complete anything,
          return to the step to make the necessary change.
        </p>
      </header>

      <!-- Amalgamation Information -->
      <v-card
        id="company-summary-vcard"
        flat
        class="mt-6"
      >
        <CardHeader
          icon="mdi-domain-plus"
          label="Amalgamation Information"
        />
        <SummaryDefineCompany />
      </v-card>

      <!-- Amalgamating Businesses Information -->
      <v-card
        id="amalgamating-businesses-information-vcard"
        flat
        class="mt-6"
      >
        <CardHeader
          icon="mdi-domain"
          label="Amalgamating Businesses Information"
        />
        <div
          class="pa-4"
          :class="{ 'invalid-section': !isAmalgamatingBusinessesSectionValid }"
        >
          <div
            v-if="!isAmalgamatingBusinessesSectionValid"
            class="amalgamating-businesses-invalid-message pb-3"
          >
            <v-icon color="error">
              mdi-information-outline
            </v-icon>
            <span class="error-text mx-1">This step is unfinished.</span>
            <router-link
              id="router-link"
              :to="{ path: isAmalgamationFilingRegular
                ? `/${RouteNames.AMALG_REG_INFORMATION}`
                : `/${RouteNames.AMALG_SHORT_INFORMATION}` }"
            >
              Return to this step to finish it
            </router-link>
          </div>

          <BusinessTableSummary />

          <template v-if="getAmalgamatingBusinessesConfirmed">
            <v-divider />

            <v-row
              id="confirm-businesses-summary"
              no-gutters
              class="pt-6 pb-2"
            >
              <v-col
                cols="12"
                sm="3"
                class="pl-2 pr-4"
              >
                <label class="font-weight-bold">Confirm Businesses</label>
              </v-col>
              <v-col
                cols="12"
                sm="9"
                class="pr-8"
              >
                <p class="ma-0 confirm-businesses-stmt">
                  I confirm the businesses listed above are correct, and I understand that all of the
                  amalgamating businesses will become historical, with historical businesses permanently
                  ceasing to be incorporated companies under the <em>Business Corporations Act</em>.
                </p>
              </v-col>
            </v-row>
          </template>
        </div>
      </v-card>

      <!-- People and Roles -->
      <v-card
        id="people-and-roles-vcard"
        flat
        class="mt-6"
      >
        <CardHeader
          icon="mdi-account-multiple-plus"
          label="People and Roles"
        />
        <ListPeopleAndRoles :isSummary="true" />
      </v-card>

      <!-- Share Structure -->
      <v-card
        id="share-structure-vcard"
        flat
        class="mt-6"
      >
        <CardHeader
          icon="mdi-sitemap"
          label="Share Structure"
        />
        <div
          v-if="hasOtherCurrency"
          id="other-currency-notice"
          class="d-flex align-start px-5 pt-5 pb-3"
        >
          <v-icon class="mr-2">
            mdi-information-outline
          </v-icon>
          <p class="ma-0">
            <strong>Important:</strong> Existing share classes may continue to use &ldquo;Other&rdquo;
            but this option is not supported for new share classes.
          </p>
        </div>
        <ListShareClass
          :isSummary="true"
          :shareClasses="getCreateShareStructureStep.shareClasses"
          :showErrorSummary="showErrorSummary"
          :isAmalgamationFiling="true"
        />
        <ListResolutions />
      </v-card>
    </section>

    <!-- Amalgamation Date and Time -->
    <section
      id="amalgamation-date-time-section"
      class="mt-10"
    >
      <header>
        <h2>Amalgamation Date and Time</h2>
        <p class="mt-4">
          Select the Date and Time of amalgamation for your business. You may select a date up
          to 10 days in the future (note: there is an <strong>additional fee of $100</strong> to
          enter an amalgamation date in the future). Unless a business has special requirements,
          most businesses select an immediate Date and Time of Amalgamation.
        </p>
      </header>

      <EffectiveDateTime
        class="mt-6"
        :class="{ 'invalid-section': isEffectiveDateTimeInvalid }"
        :effectiveDateTime="getEffectiveDateTime"
        label="Amalgamation Date and Time"
        @valid="setEffectiveDateTimeValid($event)"
        @effectiveDate="setEffectiveDate($event)"
        @isFutureEffective="setIsFutureEffective($event)"
      />
    </section>

    <!-- Document Delivery -->
    <section
      id="document-delivery-section"
      class="mt-10"
    >
      <header>
        <h2>Document Delivery</h2>
        <p class="mt-4">
          Copies of the amalgamation documents will be sent to the email addresses listed below.
        </p>
      </header>

      <v-card
        flat
        class="mt-6"
      >
        <DocumentDelivery
          class="py-8 px-6"
          :class="{ 'invalid-section': isDocumentDeliveryInvalid }"
          :editableCompletingParty="true"
          completingPartyLabel="Additional Email"
          optionalEmailLabel="Additional Email Address (Optional)"
          :invalidSection="isDocumentDeliveryInvalid"
          :contactValue="getBusinessContact.email"
          :documentOptionalEmail="documentOptionalEmail"
          contactLabel="Registered Office"
          @update:optionalEmail="setDocumentOptionalEmail($event)"
          @valid="setDocumentOptionalEmailValidity($event)"
        />
      </v-card>
    </section>

    <!-- Folio or Reference Number (mutually exclusive with Staff Payment) -->
    <section
      v-if="!IsAuthorized(AuthorizedActions.STAFF_PAYMENT)"
      id="folio-number-section"
      class="mt-10"
    >
      <header>
        <h2>Folio or Reference Number for this Filing</h2>
        <p class="mt-4">
          Enter the folio or reference number you want to use for this filing for your own tracking purposes. The
          Business Folio or Reference Number is displayed below (if available). Entering a different value below will
          not change the Business Folio or Reference Number. Only the number below will appear on the transaction report
          and receipt for this filing.
        </p>
      </header>

      <v-card
        flat
        class="mt-6"
      >
        <div
          class="px-4 py-8"
          :class="{ 'invalid-section': isFolioInvalid}"
        >
          <FolioNumber
            :initialValue="getFolioNumber"
            :isEditing="true"
            @update="setFolioNumber($event)"
            @valid="setFolioNumberValidity($event)"
          />
        </div>
      </v-card>
    </section>

    <!-- Amalgamation Statement -->
    <section
      id="amalgamation-statement-section"
      class="mt-10"
    >
      <header>
        <h2>Amalgamation Statement</h2>
        <p class="mt-4">
          Please indicate the statement applicable to this amalgamation.
        </p>
      </header>

      <AmalgamationStatement
        :class="{ 'invalid-section': isAmalgamationStatementInvalid }"
        :invalidSection="isAmalgamationStatementInvalid"
        @update="setAmalgamationCourtApproval($event)"
        @valid="setAmalgamationCourtApprovalValid($event)"
      />
    </section>

    <!-- Court Order and Plan of Arrangement -->
    <section
      v-if="IsAuthorized(AuthorizedActions.COURT_ORDER_POA)"
      id="court-order-poa-section"
      class="mt-10"
    >
      <header>
        <h2>Court Order and Plan of Arrangement</h2>
        <p class="mt-4">
          If this filing is pursuant to a court order, enter the court order number. If this
          filing is pursuant to a plan of arrangement, enter the court order number and select
          Plan of Arrangement.
        </p>
      </header>

      <v-card
        flat
        class="mt-6"
      >
        <CourtOrderPoa
          class="py-8 px-6"
          :class="{ 'invalid-section': isCourtOrderInvalid }"
          :draftCourtOrderNumber="getCourtOrderStep.courtOrder.fileNumber"
          :hasDraftPlanOfArrangement="getCourtOrderStep.courtOrder.hasPlanOfArrangement"
          :courtOrderNumberRequired="false"
          :invalidSection="isCourtOrderInvalid"
          @emitCourtNumber="setCourtOrderFileNumber($event)"
          @emitPoa="setHasPlanOfArrangement($event)"
          @emitValid="setCourtOrderValidity($event)"
        />
      </v-card>
    </section>

    <!-- Completing Party -->
    <section
      v-if="IsAuthorized(AuthorizedActions.THIRD_PARTY_CERTIFY_STMT)"
      id="completing-party-section"
      class="mt-10"
    >
      <header>
        <h2>Completing Party</h2>
      </header>

      <v-card
        flat
        class="mt-6 py-8 px-6 prevent-red-title"
        :class="{ 'invalid-section': isCompletingPartyInvalid }"
      >
        <v-form
          ref="completingPartyForm"
          lazy-validation
          @submit.prevent
        >
          <v-row no-gutters>
            <v-col
              cols="12"
              sm="3"
              class="pr-4"
            >
              <label class="title-label font-weight-bold">Completing Party</label>
            </v-col>
            <v-col
              cols="12"
              sm="9"
            >
              <v-text-field
                id="completing-party-textfield"
                filled
                persistent-hint
                label="Legal name of completing party"
                :value="getCertifyState.certifiedBy"
                :rules="[(v) => !!v || 'Please enter the full legal name of the completing party']"
                @input="onCertifiedBy($event)"
              />
            </v-col>
          </v-row>
        </v-form>
      </v-card>
    </section>

    <!-- Certify -->
    <section
      id="certify-section"
      class="mt-10"
    >
      <header>
        <h2>Certify</h2>
        <p
          v-if="isBaseCompany"
          class="mt-4"
        >
          {{ certifyText }}
        </p>
        <p
          v-else
          class="mt-4"
        >
          Confirm the legal name of the person authorized to complete and submit this application.
        </p>
      </header>

      <v-card
        flat
        class="mt-6"
      >
        <Certify
          class="py-8 px-6"
          :class="{ 'invalid-section': isCertifyInvalid, 'prevent-red-title': isBaseCompany }"
          :disableEdit="false"
          :invalidSection="isCertifyInvalid"
          :isStaff="IsAuthorized(AuthorizedActions.THIRD_PARTY_CERTIFY_STMT)"
          :showLegalName="!isBaseCompany"
          :authorizationMode="certify"
        >
          <template
            v-if="IsAuthorized(AuthorizedActions.THIRD_PARTY_CERTIFY_STMT)"
            #checkbox-label
          >
            <p class="ma-0 certify-stmt">
              {{ getCertifyState.certifiedBy || '[Completing Party]' }}
              certifies that the information provided is correct and that
              they are authorized to submit this filing on behalf of the
              {{ getEntityDescription }}.
            </p>
          </template>
        </Certify>
      </v-card>
    </section>

    <!-- Staff Payment -->
    <section
      v-if="IsAuthorized(AuthorizedActions.STAFF_PAYMENT)"
      id="staff-payment-section"
      class="mt-10"
    >
      <header>
        <h2>Staff Payment</h2>
        <p class="mt-4" />
      </header>

      <v-card
        flat
        class="mt-6"
      >
        <StaffPayment class="py-8 px-6" />
      </v-card>
    </section>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'
import { Action, Getter } from 'pinia-class'
import { useStore } from '@/store/store'
import { OTHER_CURRENCY } from '@/constants'
import { AuthorizedActions, RouteNames } from '@/enums'
import { ContactPointIF, CertifyIF, EffectiveDateTimeIF, ShareStructureIF,
  CourtOrderStepIF, DocumentDeliveryIF } from '@/interfaces'
import { FormIF } from '@bcrs-shared-components/interfaces'
import CardHeader from '@/components/common/CardHeader.vue'
import Certify from '@/components/common/Certify.vue'
import { CourtOrderPoa } from '@bcrs-shared-components/court-order-poa'
import { DocumentDelivery } from '@bcrs-shared-components/document-delivery'
import FolioNumber from '@/components/common/FolioNumber.vue'
import BusinessTableSummary from '@/components/Amalgamation/BusinessTableSummary.vue'
import AmalgamationStatement from '@/components/Amalgamation/AmalgamationStatement.vue'
import EffectiveDateTime from '@/components/common/EffectiveDateTime.vue'
import ListPeopleAndRoles from '@/components/common/ListPeopleAndRoles.vue'
import ListShareClass from '@/components/common/ListShareClass.vue'
import SummaryDefineCompany from '@/components/common/SummaryDefineCompany.vue'
import StaffPayment from '@/components/common/StaffPayment.vue'
import { CorpTypeCd, GetCorpFullDescription } from '@bcrs-shared-components/corp-type-module'
import ListResolutions from '@/components/common/ListResolutions.vue'
import { IsAuthorized, IsShareStructureComplete } from '@/utils'

@Component({
  components: {
    AmalgamationStatement,
    BusinessTableSummary,
    CardHeader,
    Certify,
    CourtOrderPoa,
    DocumentDelivery,
    FolioNumber,
    EffectiveDateTime,
    ListPeopleAndRoles,
    ListShareClass,
    ListResolutions,
    SummaryDefineCompany,
    StaffPayment
  }
})
export default class AmalgamationReviewConfirm extends Vue {
  // for template
  readonly AuthorizedActions = AuthorizedActions
  readonly IsAuthorized = IsAuthorized
  readonly RouteNames = RouteNames

  @Getter(useStore) getAmalgamatingBusinessesConfirmed!: boolean
  @Getter(useStore) getAmalgamatingBusinessesValid!: boolean
  @Getter(useStore) getAmalgamationCourtApprovalValid!: boolean
  @Getter(useStore) getBusinessContact!: ContactPointIF
  @Getter(useStore) getCertifyState!: CertifyIF
  @Getter(useStore) getCourtOrderStep!: CourtOrderStepIF
  @Getter(useStore) getCreateShareStructureStep!: ShareStructureIF
  @Getter(useStore) getDocumentDelivery!: DocumentDeliveryIF
  @Getter(useStore) getEffectiveDateTime!: EffectiveDateTimeIF
  @Getter(useStore) getEntityType!: CorpTypeCd
  @Getter(useStore) getFolioNumber!: string
  @Getter(useStore) getFolioNumberValid!: boolean
  @Getter(useStore) getUserEmail!: string
  @Getter(useStore) getValidateSteps!: boolean
  @Getter(useStore) isAmalgamationFilingRegular!: boolean
  @Getter(useStore) isBaseCompany!: boolean

  @Action(useStore) setAmalgamationCourtApproval!: (x: boolean) => void
  @Action(useStore) setAmalgamationCourtApprovalValid!: (x: boolean) => void
  @Action(useStore) setCertifyState!: (x: CertifyIF) => void
  @Action(useStore) setCourtOrderFileNumber!: (x: string) => void
  @Action(useStore) setCourtOrderValidity!: (x: boolean) => void
  @Action(useStore) setDocumentOptionalEmail!: (x: string) => void
  @Action(useStore) setDocumentOptionalEmailValidity!: (x: boolean) => void
  @Action(useStore) setEffectiveDate!: (x: Date) => void
  @Action(useStore) setEffectiveDateTimeValid!: (x: boolean) => void
  @Action(useStore) setFolioNumber!: (x: string) => void
  @Action(useStore) setFolioNumberValidity!: (x: boolean) => void
  @Action(useStore) setHasPlanOfArrangement!: (x: boolean) => void
  @Action(useStore) setIsFutureEffective!: (x: boolean) => void

  // Refs
  $refs: {
    completingPartyForm: FormIF
  }

  @Watch('isCompletingPartyInvalid')
  private validateCompletingParty (): void {
    this.$refs.completingPartyForm?.validate()
  }

  /**
   * In case submitting the amalgamation failed, we want to reset the validity of Certify.
   * This is since the checkbox has to be ticked again after the save dialog has been closed.
   */
  mounted (): void {
    this.setCertifyState({
      certifiedBy: this.getCertifyState.certifiedBy,
      valid: false
    })
  }

  /** Whether to show the List Share Class error summary. */
  get showErrorSummary (): boolean {
    if (this.isAmalgamationFilingRegular) return (!this.getCreateShareStructureStep.valid)
    // short-form amalgamations adopt their share structure from the holding/primary
    // business -- check its completeness instead of the (nonexistent) step validity
    return !IsShareStructureComplete(this.getCreateShareStructureStep.shareClasses)
  }

  /**
   * Whether any share class or series in the filing carries the legacy "OTHER"
   * currency type (migrated from COLIN). Used to surface a notice on the
   * Review page that "Other" is grandfathered but not supported for new shares.
   */
  get hasOtherCurrency (): boolean {
    const classes = this.getCreateShareStructureStep.shareClasses || []
    return classes.some(c =>
      c.currency === OTHER_CURRENCY ||
      (c.series || []).some(s => s.currency === OTHER_CURRENCY)
    )
  }

  /** The entity description,  */
  get getEntityDescription (): string {
    return GetCorpFullDescription(this.getEntityType)
  }

  /** Is true when the effective date-time conditions are not met. */
  get isEffectiveDateTimeInvalid (): boolean {
    return this.getValidateSteps && !this.getEffectiveDateTime.valid
  }

  /** The Certify section instructions. */
  get certifyText (): string {
    const whoseAuthorization = IsAuthorized(AuthorizedActions.THIRD_PARTY_CERTIFY_STMT)
      ? 'Certify the completing party\'s authorization to complete and submit this filing.'
      : 'Certify your authorization to complete and submit this application.'
    return `${whoseAuthorization} The name of the person submitting this filing will be displayed in the ` +
      `history of filings for this ${this.getEntityDescription}.`
  }

  /** Whether the Amalgamating Businesses section is valid (businesses valid AND confirmed). */
  get isAmalgamatingBusinessesSectionValid (): boolean {
    return (this.getAmalgamatingBusinessesValid && this.getAmalgamatingBusinessesConfirmed)
  }

  /** Is true when staff have not entered the completing party's name. */
  get isCompletingPartyInvalid (): boolean {
    return (
      this.getValidateSteps &&
      IsAuthorized(AuthorizedActions.THIRD_PARTY_CERTIFY_STMT) &&
      !this.getCertifyState.certifiedBy
    )
  }

  /** Saves the completing party's name as the Certified By value. */
  onCertifiedBy (val: string): void {
    this.setCertifyState({ valid: this.getCertifyState.valid, certifiedBy: val })
  }

  /** Is true when the certify conditions are not met. */
  get isCertifyInvalid (): boolean {
    if (this.isBaseCompany) {
      return this.getValidateSteps && !this.getCertifyState.valid
    }
    return this.getValidateSteps && !(this.getCertifyState.certifiedBy && this.getCertifyState.valid)
  }

  /** Is true when the Court Order conditions are not met. */
  get isCourtOrderInvalid (): boolean {
    return (this.getValidateSteps && !this.getCourtOrderStep.valid)
  }

  /** Is true when the Folio Number is not valid */
  get isFolioInvalid (): boolean {
    return (this.getValidateSteps && !this.getFolioNumberValid)
  }

  /** Is true when the amalgamation statement is not valid */
  get isAmalgamationStatementInvalid (): boolean {
    return (this.getValidateSteps && !this.getAmalgamationCourtApprovalValid)
  }

  /** Is true when the Document Delivery conditions are not met. */
  get isDocumentDeliveryInvalid (): boolean {
    return (this.getValidateSteps && !this.getDocumentDelivery.valid)
  }

  /**
   * The initial Document Delivery additional email.
   * Default: the user's own email (not pre-populated for staff); editable.
   */
  get documentOptionalEmail (): string {
    return this.getDocumentDelivery.documentOptionalEmail ||
      (IsAuthorized(AuthorizedActions.THIRD_PARTY_CERTIFY_STMT) ? '' : this.getUserEmail)
  }
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/theme.scss';

#amalgamation-review-confirm {
  /* Set "header-counter" to 0 */
  counter-reset: header-counter;
}

h2::before {
  /* Increment "header-counter" by 1 */
  counter-increment: header-counter;
  content: counter(header-counter) '. ';
}

.confirm-businesses-stmt {
  color: $gray7;
}
</style>
