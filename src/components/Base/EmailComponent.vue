<template>

    <q-input style="width: 100%" type="email" @update:modelValue="onUpdate(thismodel)" debounce="300"
      :label="baseCompService.getLabelText(thismodel) + (selectedemail && selectedemail.name ? ' -> ' + selectedemail?.name : '')"
      class="inputfield" :readonly="!CanEmailEdit(thismodel)" :ref="'ref' + thismodel?.id.toString()"
      v-model="thismodel.strvalue" :id="thismodel.id">
      <q-menu v-model="showSuggest" no-focus no-refocus no-parent-event fit auto-close>
        <q-list dense>
          <q-item clickable v-close-popup v-for="s in suggestions" :key="s.email" @click="changeEmail(s)">
            <q-item-section>
              <q-item-label>{{ s.name }}</q-item-label>
              <q-item-label caption>{{ s.email }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-menu>
      <template v-slot:append>
        <q-btn class="cursor-pointer bg-grey-2 text-blue-10" v-if="CanEmailSelect(thismodel)" dense>
          <q-icon name="email"></q-icon>
          <q-menu transition-show="fade" transition-hide="scale" :key="thismodel.id">
            <q-select use-input @filter="filterFn" hide-bottom-space closable append-to-body v-model="selectedemail"
              clearable :options="options" options-dense attach chips deletable-chips option-label="name"
              @update:model-value="changeEmail" label="Email" single map-options>
              <template v-slot:selected>
                {{ selectedemail?.name }}
              </template>
              <template v-slot:after-options>
                <q-item class="text-secondary" clickable v-close-popup>
                  <q-item-section>Schließen</q-item-section>
                </q-item>
                <q-separator />
              </template>

            </q-select>
          </q-menu>
        </q-btn>
      </template>
    </q-input>
</template>

<script lang="ts">
import { IStrDetailValue, IEmail, IRef, IInfo } from '../../Services/Interfaces';
import {
  globalInfoService,
  globalUpdateDetailService,
} from '../../Services/GlobalService';

import { CrudType, InfoType } from '../../Services/enums';

import { inject, defineComponent, ref, watch } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';
import LoginViewModel from 'src/Services/LoginViewModel';

export default defineComponent({
  name: 'EmailComponent',
  props: {
    model: { default: <IStrDetailValue>{ strvalue: '' } },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  emits: ['childRefs', 'onChange'],
  setup(props) {



    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      throw new Error('Bassubcomponent not registered');
    }
    const thismodel = ref({ ...props.model });
    watch(() => props.model, (newValue, oldValue) => {
      thismodel.value = newValue;
    })

    const emails = ref();
    const options = ref(new Array<IEmail>());

    return {
      thismodel,
      baseCompService,
      selectedemail: ref<IEmail | null>(null),
      loginViewModel,
      emails,
      options,
      suggestions: ref(new Array<IEmail>()),
      showSuggest: ref(false),
    };

  },

  methods: {

    filterFn(val: any, update: any, abort: any) {

      update(() => {
        if (!val) {
          this.options = this.emails;
          return;
        }
        const needle = val.toString().toLowerCase();
        this.options = this.emails.filter(
          (v: IEmail) => v.name?.toString().toLowerCase().indexOf(needle) > -1
        );
      });
    },

    changeEmail(e: IEmail | null): void {
      if (!e) return;
      this.selectedemail = e;
      this.thismodel.strvalue = e.email;
      this.suggestions = [];
      this.showSuggest = false;
      this.emit(this.thismodel);
    },

    suggest(model: IStrDetailValue): void {
      const needle = (model?.strvalue ?? '').toString().toLowerCase().trim();
      if (!this.emails || needle.length < 3) {
        this.suggestions = [];
        this.showSuggest = false;
        return;
      }
      this.suggestions = this.emails
        .filter(
          (v: IEmail) =>
            v.email?.toString().toLowerCase().startsWith(needle) ||
            v.name?.toString().toLowerCase().startsWith(needle)
        )
        .slice(0, 10);
      this.showSuggest =
        this.suggestions.length > 0 && this.CanEmailEdit(this.thismodel);
    },

    CanEmailEdit(model: IStrDetailValue): boolean {
      if (model == undefined) return false;
      if (model.crud == 'noedit') return false;
      if (
        model.fieldname.toLowerCase() == 'to' ||
        model.fieldname.toLowerCase() == 'email'
      ) {
        if (model.crud == 'create') return true;
        if (this.emails == undefined) return false;
        return this.modus != 'noedit';
      }
      return false;
    },

    CanEmailSelect(model: IStrDetailValue): boolean {
      if (this.modus == 'noedit') return false;
      if (model == undefined) return false;
      if (model.fieldname.toLowerCase() == 'to' || model.fieldname.toLowerCase() == 'email') {
        return true;
      }
      if (model.crud == 'noedit') return false;
      if (model.crud == 'create') return true;
      return false;
    },

    onUpdate(model: IStrDetailValue): void {
      this.suggest(model);
      this.emit(model);
    },

    emit(model: IStrDetailValue): void {
      if (this.baseCompService.canUpdate(model)) {
        model.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(model);
      }
      this.$emit('onChange', model);
    },
  },

  async mounted() {
    try {
      const user = await this.loginViewModel.GetUser();
      const emails = await this.loginViewModel.getEmails(user.token, false);
      this.emails = emails;
      this.options = [...emails];
      this.$emit('childRefs', <IRef>{
        ref: this.$refs['ref' + this.model.id.toString()],
        id: this.model.id,
      });
    } catch (e) {
      globalInfoService.sendMessage(<IInfo>{
        error: e,
        msg: 'Mounted Email',
        type: InfoType.debug,
      });
    }
  },
});
</script>
