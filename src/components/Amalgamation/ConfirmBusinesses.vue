<template>
  <v-card
    id="confirm-businesses"
    flat
    class="py-8 px-6 prevent-red-title"
    :class="{ 'invalid-section': isInvalid }"
  >
    <v-row no-gutters>
      <v-col
        cols="12"
        sm="3"
        class="pr-4"
      >
        <label class="title-label">Confirm Businesses</label>
        <p
          v-if="isInvalid"
          class="mt-1 error-text"
        >
          Check this box to continue
        </p>
      </v-col>

      <v-col
        cols="12"
        sm="9"
      >
        <v-checkbox
          id="confirm-businesses-checkbox"
          hide-details
          class="mt-0 pa-5 bg-gray"
          :class="{ 'error-text': isInvalid }"
          :inputValue="getAmalgamatingBusinessesConfirmed"
          @change="setAmalgamatingBusinessesConfirmed(!!$event)"
        >
          <template #label>
            <div class="confirm-stmt">
              I confirm the <strong>businesses listed above are correct</strong>, and I understand
              that all of the amalgamating businesses will become historical,
              <strong>with historical businesses permanently ceasing to be incorporated companies
                under the <em>Business Corporations Act</em></strong>.
            </div>
          </template>
        </v-checkbox>
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator'
import { Action, Getter } from 'pinia-class'
import { useStore } from '@/store/store'

@Component({})
export default class ConfirmBusinesses extends Vue {
  @Getter(useStore) getAmalgamatingBusinessesConfirmed!: boolean
  @Getter(useStore) getShowErrors!: boolean

  @Action(useStore) setAmalgamatingBusinessesConfirmed!: (x: boolean) => void

  /** Whether to show the error state (after visiting the Review step, while unchecked). */
  get isInvalid (): boolean {
    return (this.getShowErrors && !this.getAmalgamatingBusinessesConfirmed)
  }
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/theme.scss';

.title-label {
  font-weight: bold;
  color: $gray9;
}

.confirm-stmt {
  display: inline;
  color: $gray7;
  font-size: $px-16;
  font-weight: normal;
  line-height: 1.2rem;
}

.bg-gray {
  background-color: $gray1;
}

// align checkbox with top of its label
:deep(.v-input--checkbox .v-input__slot) {
  align-items: flex-start;
}

// checkbox on error styling
:deep(.v-input--checkbox.error-text .v-input__control .v-input__slot .v-input--selection-controls__input i) {
  color: $app-red;
}
</style>
