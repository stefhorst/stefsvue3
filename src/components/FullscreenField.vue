<template>
  <q-page class="fullscreen-field q-pa-md">
    <Titel :title="field ? (field.fieldlabel || field.fieldname) : ''" />

    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner size="2rem" />
    </div>
    <component v-else-if="field" :is="fieldComponent" :model="field" modus="update" :showLabel="false"
      :fullscreen="true" @onModelChanged="onModelChanged" />
  </q-page>
</template>

<script lang="ts">
import { defineComponent, inject, ref } from 'vue';
import { dataService } from 'src/Services/DataServices';
import { IStrDetailValue } from 'src/Services/Interfaces';
import LoginViewModel from 'src/Services/LoginViewModel';
import ChipComponent from './Base/ChipComponent.vue';
import MemoComponent from './Base/MemoComponent.vue';
import RelationComponent from './Base/RelationComponent.vue';
import Titel from './Titel.vue';

export default defineComponent({
  name: 'FullscreenField',
  components: { ChipComponent, MemoComponent, RelationComponent, Titel },
  setup() {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    return {
      loginViewModel,
      field: ref<IStrDetailValue | null>(null),
      loading: ref(true),
      fieldComponent: ref('MemoComponent'),
    };
  },
  methods: {
    onModelChanged(field: IStrDetailValue): void {
      this.field = field;
    },
    load(): void {
      const baseId = Number(this.$route.params.base_id);
      const fieldId = Number(this.$route.params.field_id);
      const inputType = String(this.$route.params.inputtype).toLowerCase();

      this.loginViewModel.GetUser().then((user) => {
        dataService.InitbyToken(user.token);
        return dataService.get<IStrDetailValue[]>('Service/GetDetailValuesFast/' + baseId);
      }).then((fields) => {
        this.field = fields.find((item) => Number(item.id) === fieldId) || null;
        this.fieldComponent = this.field?.valuetyp?.toLowerCase() === 'relation'
          ? 'RelationComponent'
          : inputType === 'chips'
            ? 'ChipComponent'
            : 'MemoComponent';
      }).finally(() => {
        this.loading = false;
      });
    },
  },
  mounted() {
    this.load();
  },
});
</script>

<style scoped>
.fullscreen-field {
  min-height: 100vh;
}
</style>
