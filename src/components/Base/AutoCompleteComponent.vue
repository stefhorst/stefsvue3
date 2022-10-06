<template >
  <div v-if="canShow(thismodel)">
    <b-form-group
      :id="'action' + thismodel.id.toString()"
      label-cols-sm="2"
      label-cols-lg="2"
      :label="getLabelText(thismodel)"
      style="color:  darkblue; "
      :label-for="'actionimage' + thismodel.id"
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
          v-model="autovalue"
          :ref="'ref' + thismodel.id.toString()"
          :id="'actionimage' + thismodel.id.toString()"
          :items="entries"
          :loading="isLoading"

          item-text="search"
          item-value="search"
          :readonly="!canEdit(thismodel)"
          attach
          allow-overflow
          @change="onUpdate(autovalue)"
          @input="inputValue()"
          :search-input.sync="strsearch"
          color="white"
          :return-object="true"
        ></v-combobox>
      </b-input-group>
    </b-form-group>
    <ActionComponent :showAction="canAction" :model="thismodel" />
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from "vue-property-decorator";
import {
  IStrDetailValue,
  IStrValue,
  ISelectItem,
  IFullText,
  IFullTextBase,
  IInfo,
  IUser
} from "@/Services/Interfaces";
import {
  globalUpdateDetailService,
  globalInfoService
} from "@/Services/GlobalService";
import { InfoType, CrudType } from "@/Services/enums";
import ActionComponent from "./ActionComponent.vue";
import BaseSubComponent from "./BaseSubComponent.vue";
import { dataService } from "@/Services/DataServices";
import store from "@/store";

@Component({ components: { ActionComponent, BaseSubComponent } })
export default class AutoCompleteComponent extends BaseSubComponent {
  count: any;
  autovalue: any;
  entries: IFullText[];
  isLoading: any;
  descriptionLimit: any;
  private strsearch: string = "";
  thismodels: any;
  thismodel: IStrDetailValue;
  user = <IUser>{};
  isactivated : boolean = false;;

  constructor() {
    super();
    this.name = "AutoCompleteComponent";
    this.canAction = false;

    this.thismodel = <IStrDetailValue>{};
    this.autovalue = null;
    this.isLoading = false;
    this.entries = new Array<IFullText>();
  }

  onUpdate(model: any) {
    if (this.canUpdate(this.thismodel)) {
      if (this.thismodel.valuetyp.toLowerCase() == "innerlink") {
        if (model.base_id == undefined) {
          globalInfoService.sendMessage(<IInfo>{
            msg: "Bitte auch eine Verknüpfung auswählen.. nicht wahr.",
            type: InfoType.warning,
            error: "Link unbekannt"
          });
        } else {
          this.thismodel.crud = CrudType.updatechildbaseid;
          this.thismodel.child_base_id = model.base_id;
          this.thismodel.strvalue = model.search;
        }
      } else {
        this.thismodel.crud = CrudType.updatestrvalue;
        this.thismodel.strvalue =
          model.base_id != undefined ? model.search : model;
      }

      globalUpdateDetailService.sendMessage(this.thismodel);
    }
  }


inputValue()
{
  if (!this.strsearch)
  {
      switch(this.thismodel.fieldname.toLowerCase())
      {
          case "ort":
             this.onPropertyChanged("");
      }
  }
}


  @Watch("strsearch")
  onPropertyChanged(value: any) {

    
    if (this.isactivated == false) return;

    // Items have already been loaded
    if (this.items != undefined && this.items.length > 0) return;

    // Items have already been requested
    if (this.isLoading) return;

    this.isLoading = true;
    var url = "Service/GetAutoCompleteValues";

    dataService.InitbyToken(this.user.token);

    this.thismodel.filter = !value ? "" : value;
    dataService
      .post<IStrDetailValue, IFullText[]>(url, this.thismodel)
      .then(res => {
        this.entries = res;
        this.isLoading = false;
      })
      .catch(err => {
        globalInfoService.sendMessage(<IInfo>{
          msg: "Werte zum vervollständigen konnten nicht geholt werden.",
          type: InfoType.warning,
          error: err
        });
      })
      .finally(() => (this.isLoading = false));
  }

  items(): IFullText[] {
    return this.entries;
  }

  public data() {
    return {
      thismodel: this.model,
      autovalue: this.model ?   this.model.strvalue : null,
      descriptionLimit: 60,
      isLoading: false,
      currentval: this.model ?  this.model.strvalue : null,
      canAction: false,
      user: store.getters.user,
      isactivated: false,
    };
  }

  computed() {}
  mounted()
  {
    this.isactivated = true;

  }
}
</script>

