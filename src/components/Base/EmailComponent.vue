<template>
  <div v-if="canShow(thismodel)">
    <b-form-group
      :id="'lablemail' + thismodel.id.toString()"
      label-cols-sm="2"
      label-cols-lg="2"
      class="label"
      :label="thismodel.fieldname"
      style="color:  darkblue; "
      :label-for="'emailinput' + thismodel.id.toString()  "
      v-b-tooltip.hover
      :title="thismodel.tooltip"
    >
      <b-input-group>
        <b-input-group-prepend v-if="showAction(thismodel)">
          <b-button size="sm" @click="canAction = !canAction" variant="transparent">
            <b-img-lazy :src="loadActionImage()"></b-img-lazy>
          </b-button>
        </b-input-group-prepend>

        <v-combobox
          v-if="CanEmailEdit(thismodel)  "
          :ref="'ref' + thismodel.id.toString()"
          :items="emails"
          :id="'emailinput' + thismodel.id.toString()"
          attach
          :readonly="!canEdit(thismodel)"
          allow-overflow
          v-model="selectedemail"
          :search-input="search"
          item-text="name"
          item-value="email"
          :hint="getHint(selectedemail)"
          @change="changed(selectedemail)"
          :return-object="false"
          single-line
        ></v-combobox>

        <v-select
        append-to-body
          v-if="!CanEmailEdit(thismodel)"
          :ref="'ref' + thismodel.id.toString()"
          allow-overflow
          :items="emails"
          :id="'emailinputreadonly' + thismodel.id.toString()"
          :readonly="!canEdit(thismodel)"
          attach
          v-model="selectedemail"
          item-text="name"
          item-value="email"
          item-color="success"
          @change="changed(selectedemail)"
          return-object
        ></v-select>
      </b-input-group>
    </b-form-group>
    <ActionComponent :showAction="canAction" :model="thismodel" />
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from "vue-property-decorator";
import { IStrDetailValue, IEmail } from "@/Services/Interfaces";
import { globalUpdateDetailService } from "@/Services/GlobalService";
import { loginViewModel } from "@/Services/LoginViewModel";
import { CrudType } from "@/Services/enums";
import BaseSubComponent from "./BaseSubComponent.vue";
import ActionComponent from "./ActionComponent.vue";
import store from "@/store";

@Component({ components: { ActionComponent, BaseSubComponent } })
export default class EmailComponent extends BaseSubComponent {
  emails: IEmail[];
  Id: number;
  constructor() {
    super();
    this.name = "EmailComponent";

    this.thismodel = <IStrDetailValue>{};
    this.selectedemail = {};
    this.Id = new Date().getTime();
    this.emails = new Array<IEmail>();
  }

/**Email darf eeditiert werden */
CanEmailEdit(model: IStrDetailValue) : boolean
{
  return true;
  if (model == undefined) return false;
  if (model.typname.toLowerCase() == "whatsup")
  {
      if (model.crud == "create") return true;
      return this.emails.filter(t=> t.email == model.strvalue).length > 0;
  }
  var result =  model.crud != "noedit"  ;
  if (!result)
  {
      return this.emails.filter(t=> t.email == model.strvalue).length > 0;
  }
  return result;
}



  getHint(e: IEmail): string {
    if (!this.emails)  return "";
    var email = e.email == undefined ? <any>e : e.email;
    var filtertxte = this.emails.filter(t => t.email == email);
    if (filtertxte.length > 0) return filtertxte[0].name;
    return e.email == undefined ? <any>e : e.name;
  }

  changed(e: IEmail): void {
    this.thismodel.strvalue = e.email == undefined ? <any>e : e.email;
    this.onUpdate(this.thismodel);
    if (this.thismodel.id && this.thismodel.id > 0)
    {
      loginViewModel.getEmails().then(e => {
        this.emails = e;
      });
    }
  }

  thismodel: IStrDetailValue;
  name: string;
  selectedemail: any;

  

  data() {
    return {
      thismodel: this.model,
      emails: store.getters.emails,
      selectedemail: (this.model ?  this.model.strvalue : ''),
      search: null,
      canAction: false
    };
  }

  onUpdate(model: IStrDetailValue): void {
    if (this.canUpdate(model)) {
      model.crud = CrudType.updatestrvalue;
      globalUpdateDetailService.sendMessage(model);
      this.selectedemail = model.strvalue;
    }
  }

  mounted() {
    try {
      loginViewModel.getEmails().then(e => {
        this.emails = e;
      });
    } catch (e) {
      console.debug(e);
    }
  }
}
</script>

