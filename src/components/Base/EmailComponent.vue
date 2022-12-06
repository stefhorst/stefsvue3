<template>
  <div v-if="basecomponent.canShow(thismodel)">
    <q-input size="50" type="email" @change="onUpdate(thismodel)" :label="basecomponent.getLabelText(thismodel)"
      class="inputfield" :readonly="!CanEmailEdit(thismodel)" v-model="thismodel.strvalue" :id="thismodel.id">

      <template v-slot:append>
        <q-select v-if="CanEmailSelect(thismodel)" append-to-body v-model="selectedemail" :options="emails" dense attach
          chips deletable-chips option-label="name" @update:model-value="changeEmail" label="Liste Emails"
          single></q-select>
      </template>

    </q-input>

  </div>
</template>

<script lang="ts">
import { IStrDetailValue, IEmail } from '../../Services/Interfaces';
import { globalUpdateDetailService } from '../../Services/GlobalService';

import { CrudType } from '../../Services/enums';

import { inject, defineComponent, ref, reactive } from 'vue';
import BaseSubComponent from './BaseSubComponent';
import LoginViewModel from 'src/Services/LoginViewModel';

export default defineComponent({
  name: 'EmailComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');
    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;
    if (basecomponent == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = reactive({ ...props.model });
    const emails = ref();
    return {
      thismodel,
      basecomponent,
      selectedemail: ref(''),
      loginViewModel,
      emails,
    };
  },
  methods: {
    changeEmail(e): void {
      this.thismodel.strvalue = e.email;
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
<<<<<<< HEAD
        return this.emails.filter(t => t.email == model.strvalue).length > 0;
=======
        return this.emails.filter((t) => t.email == model.strvalue).length > 0;
>>>>>>> 35aac3175c447cbdae90fae8e9080bd02d72b05f
      }
      return false;
    },

    CanEmailSelect(model: IStrDetailValue): boolean {
      if (model == undefined) return false;
<<<<<<< HEAD
      if (model.fieldname.toLowerCase() == 'to') {
        return true;
=======
      if (
        model.fieldname.toLowerCase() == 'to' ||
        model.fieldname.toLowerCase() == 'email'
      ) { return true;
>>>>>>> 35aac3175c447cbdae90fae8e9080bd02d72b05f
      }
      if (model.crud == 'noedit') return false;
      if (model.crud == 'create') return true;
      return false;
    },

    getHint(e: IEmail): string {
      if (!this.emails) return '';
      var email = e.email == undefined ? <any>e : e.email;
      var filtertxte = this.emails.filter((t) => t.email == email);
      if (filtertxte.length > 0) return filtertxte[0].name;
      return e.email == undefined ? <any>e : e.name;
    },

    changed(e: IEmail): void {
      this.thismodel.strvalue = e.email == undefined ? <any>e : e.email;
      this.onUpdate(this.thismodel);
      if (this.thismodel.id && this.thismodel.id > 0) {
        this.loginViewModel.getEmails().then((e) => {
          this.emails = e;
        });
      }
    },

    onUpdate(model: IStrDetailValue): void {
      if (this.basecomponent.canUpdate(model)) {
        model.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(model);
        this.selectedemail = model.strvalue;
      }
    },
  },

  mounted() {
    try {
      this.loginViewModel.getEmails().then((e) => {
        this.emails = e;
      });
    } catch (e) {
      console.debug(e);
    }
  },
});
</script>
