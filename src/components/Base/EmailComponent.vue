<template>
  <div v-if="baseCompService.canShow(thismodel)">
    <q-input
      style="width: 100%"
      type="email"
      @update:modelValue="onUpdate(thismodel)"
      :label="baseCompService.getLabelText(thismodel)"
      class="inputfield"
      :readonly="!CanEmailEdit(thismodel)"
      :ref="'ref' + thismodel.id.toString()"
      v-model="thismodel.strvalue"
      :id="thismodel.id"
    >
      <template v-slot:append>
        <q-btn
          class="cursor-pointer bg-grey-2 text-blue-10"
          v-if="CanEmailSelect(thismodel)"
        >
          <q-icon name="email"></q-icon>
          <q-menu
            transition-show="scale"
            transition-hide="scale"
            :key="model.id"
          >
            <q-select

              use-input
              @filter="filterFn"
              hide-bottom-space
              closable
              append-to-body
              v-model="selectedemail"
              :options="options"
              attach
              chips
              deletable-chips
              option-label="name"
              @update:model-value="changeEmail"
              label="Emails"
              single
              map-options
            >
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
  </div>
</template>

<script lang="ts">
import { IStrDetailValue, IEmail, IRef } from '../../Services/Interfaces';
import {
  globalUpdateDetailService,
  globalUserService,
} from '../../Services/GlobalService';

import { CrudType } from '../../Services/enums';

import { inject, defineComponent, ref, reactive } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';
import LoginViewModel from 'src/Services/LoginViewModel';

export default defineComponent({
  name: 'EmailComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  emits: ['childRefs'],
  setup(props) {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = reactive({ ...props.model });
    const emails = ref();
    const options = ref(new Array<IEmail>());
    return {
      thismodel,
      baseCompService,
      selectedemail: ref(<IEmail>{}),
      loginViewModel,
      emails,
      options,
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
          (v: IEmail) => v.name.toString().toLowerCase().indexOf(needle) > -1
        );
      });
    },

    changeEmail(e: any): void {
      this.thismodel.strvalue = e.email;
      this.onUpdate(this.thismodel);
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
      if (model.fieldname.toLowerCase() == 'to') {
        return true;
      }
      if (model.crud == 'noedit') return false;
      if (model.crud == 'create') return true;
      return false;
    },

    getHint(e: IEmail): string {
      if (!this.emails) return '';
      var email = e.email == undefined ? <any>e : e.email;
      var filtertxte = this.emails.filter((t: any) => t.email == email);
      if (filtertxte.length > 0) return filtertxte[0].name;
      return e.email == undefined ? <any>e : e.name;
    },

    changed(e: IEmail): void {
      this.thismodel.strvalue = e.email == undefined ? <any>e : e.email;
      this.onUpdate(this.thismodel);

      if (this.thismodel.id && this.thismodel.id > 0) {
        this.loginViewModel.GetUser().then((user) => {
          this.loginViewModel.getEmails(user.token, false).then((e) => {
            this.emails = e;
            this.options = [...this.emails];
          });
        });
      }
    },

    onUpdate(model: IStrDetailValue): void {
      if (this.baseCompService.canUpdate(model)) {
        model.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(model);
      }
    },
  },

  mounted() {
    try {
      this.loginViewModel.GetUser().then((user) => {
        this.loginViewModel.getEmails(user.token, true).then((e) => {
          this.emails = e;
          this.options = [...this.emails];
        });
      });
      this.$emit('childRefs', <IRef>{
        ref: this.$refs['ref' + this.model.id.toString()],
        id: this.model.id,
      });
    } catch (e) {
      console.debug(e);
    }
  },
});
</script>
