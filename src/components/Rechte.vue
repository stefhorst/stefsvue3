<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div>

    <Titel title="Rechte"></Titel>
    <div class="q-pa-md">
      <div class="row">
        <div class="col-4">
          <q-tooltip>
            User
          </q-tooltip>
          <q-select use-input hide-bottom-space closable append-to-body v-model="selectedemail" clearable
            @filter="filterFn" :options="options" options-dense attach chips deletable-chips option-label="name"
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
        </div>
        <div class="col-4">
          <q-tooltip>
            Berichtigung
          </q-tooltip>
          <q-select v-model="selectedpermission" single option-label="Permissionname"
        
          style="min-width: 10%;" filled
            use-input :options="permissions" clearable label="Rechte">
            <template v-slot:option="scope">
              <q-item v-bind="scope.itemProps" @click="select(scope.opt)">
                <q-item-section>
                  <q-item-label>{{ scope.opt.Permissionname }}
                    <q-tooltip v-if="scope.opt.Description">
                      {{ scope.opt.Description }}
                    </q-tooltip>

                  </q-item-label>
                </q-item-section>
              </q-item>
            </template>
          </q-select>
        </div>
        <div class="col-4">
          <q-tooltip>
            Methoden
          </q-tooltip>
          <q-select v-model="selectmethod" single option-label="Functionname" style="min-width: 10%;" filled use-input
            :options="thismethods()" clearable label="Methoden">
            <template v-slot:option="scope">
              <q-item v-bind="scope.itemProps">
                <!--   <q-item-section>
              <q-item-label>{{ scope.opt.Group_Permission_id }}</q-item-label>
              </q-item-section> -->
                <q-item-section>

                  <q-item-label>{{ scope.opt.Functionname }}
                    <q-tooltip v-if="scope.opt.Description">
                      {{ scope.opt.Description }}
                    </q-tooltip>

                  </q-item-label>
                </q-item-section>
              </q-item>
            </template>
          </q-select>
        </div>
      </div>
      <div class="row">
        <div class="col-4">
          <q-tooltip>
            Modul / Classname
          </q-tooltip>

          <div class="q-gutter-sm">
            <q-radio v-model="selectedclassname" val="DataService" label="DataService"
              @update:model-value="changeEmail({ email: selectedemail.email })" />
            <q-radio v-model="selectedclassname" val="Service" label="Service"
              @update:model-value="changeEmail({ email: selectedemail.email })" />
            <q-radio v-model="selectedclassname" val="SichererText" label="SichererText"
              @update:model-value="changeEmail({ email: selectedemail.email })" />
          </div>
        </div>
        <div class="col-4">
          <q-tooltip>
            Grouppermission
          </q-tooltip>


          <div class="q-gutter-sm">

            <q-radio v-for="group in permissiongroups" :key="group.Group_permission_id" v-model="selectedgrouppermission"
              :val="group.Group_permission_id" @update:model-value="updategroupPermission"
              :label="group.Permissionname" />

          </div>
        </div>


        <div class="col"></div>
        <div class="col-1">
          <q-btn class="bg-white text-blue-8 float-right q-mt-md q-mr-md q-mb-xs  " outline rounded
            :disabled="!canSave()" @click="saveRechte()">Save
          </q-btn>

        </div>

      </div>

      <q-table title="" :rows="permissionmodelscomp" :columns="fields" row-key="id" auto-width
        v-model:pagination="pagination" wrap-cells @row-click="onRowSelected">
        <template v-slot:body-cell-actions="props">
          <q-td :props="props">

            <q-btn class="bg-white text-amber-5 float-right q-qm-md q-mr-xs" icon="delete"
              @click="onDelete(props.row)"></q-btn>
            <!-- <q-btn class="bg-white text-blue-5 float-right q-qm-md"  icon="update" @click="onDelete(props.row)"></q-btn> -->
          </q-td>
        </template>


      </q-table>
    </div>
  </div>
</template>

<script lang="ts">
import { IPicture, IInfo, IAppControl, Permission, IEmail, PermissionModel, PermissionGroup, PermissionMethod } from '../Services/Interfaces';
import {
  globalInfoService,
  globalappcontrolService,
} from '../Services/GlobalService';
import { dataService } from '../Services/DataServices';
import store from 'src/store/store';
import { defineComponent, inject, reactive, ref } from 'vue';
import Titel from 'src/components/Titel.vue';
import EmailComponent from './Base/EmailComponent.vue';
import LoginViewModel from 'src/Services/LoginViewModel';
import { FunctionnameDefault, InfoType } from 'src/Services/enums';
import Info from 'src/Services/Info';

export default defineComponent({
  components: { Titel, EmailComponent },
  name: 'Rechte',
  setup: () => {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    var permissions = ref(new Array<Permission>());

    return {
      selectedclassname: ref('DataService'),
      methods: ref([]),
      selectmethod: ref(null),
      selectedgrouppermission: ref<PermissionGroup>(),
      permissiongroups: ref(new Array<PermissionGroup>),
      selectedFunction: ref(FunctionnameDefault.Aktualisieren),
      selectedgroupId: ref(0),
      pagination: ref({
        rowsPerPage: 15,
      }),
      loginViewModel,
      permissions,
      selectedpermission: ref<PermissionModel | null>(null),
      emails: ref(new Array<IEmail>()),
      options: ref(new Array<IEmail>()),
      selectedemail: ref(<IEmail>{}),
      permissionmodels: ref(new Array<PermissionModel>()),
      fields: ref([

        { name: 'Group_Permission_id', field: 'Group_Permission_id', align: 'left', label: 'Group Permissionid', style: 'width: 2rem' },
        { name: 'PermissionName', field: 'Permissionname', align: 'left', label: 'PermissionName' },
        { name: 'Classname', field: 'Classname', align: 'left', label: 'Modul/Klasse' },
        { name: 'Functionname', field: 'Functionname', align: 'left', label: 'Funktion/Methode' },
        { name: 'Description', field: 'Description', align: 'left', label: 'Beschreibung' },
        { name: 'Message', field: 'Message', align: 'left', label: 'Meldung' },
        { name: 'actions', field: 'actions', label: 'Aktion', align: 'right' }
      ])
    };
  },
  computed: {
    permissionmodelscomp() {
      if (this.selectedpermission) {
        return [...this.permissionmodels.filter(f => f.Permissionname == this.selectedpermission.Permissionname)];
      }
      return [...this.permissionmodels];
    }
  },
  methods: {

    thismethods() {
      return [...new Set(this.methods.filter(f => !this.selectedclassname || f.Classname == this.selectedclassname).map(m => <any>{ Functionname: m.Functionname, Description: m.Description }))];
    },
    updategroupPermission(e) {
      var grouppermissionname = this.permissiongroups.find(f => f.Group_permission_id == this.selectedgrouppermission)?.Permissionname

      var trypermissionnsingle = this.permissions.find(f => f.Permissionname == grouppermissionname);
      if (trypermissionnsingle) {
        if (grouppermissionname) {
          this.selectedpermission = trypermissionnsingle;
        }
      }
    },
    onDelete(e: PermissionModel) {
      var url = 'Rechte/DeletePermissionofUser';
      dataService.InitbyToken(store.getters.user.token);
      dataService.post<PermissionModel, number>(url, e).then(
        (g) => {

          globalInfoService.sendMessage(<IInfo>{
            msg: g + ' Entfernt',
            error: null, type: InfoType.info
          });
          this.changeEmail({ email: this.selectedemail.email });

        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Delete permission',
            error: e,
          });
        }
      )
    },
    canSave() {
      return this.selectedemail && this.selectedclassname && this.selectedpermission;
    },
    saveRechte() {

      var desc = ''
      if (this.selectedclassname == 'DataService') {
        this.selectedFunction = FunctionnameDefault.Read;
        var grouppermissionname = this.permissiongroups.find(f => f.Group_permission_id == this.selectedgrouppermission)?.Permissionname
        desc = 'Lesen ' + grouppermissionname;
      } else {
        this.selectedFunction = this.selectmethod.Functionname;
      }
      var p = <PermissionModel>{};
      p.Description = desc;
      p.Psw = '';
      p.User_id = this.selectedemail.email;
      p.Functionname = this.selectedFunction;
      p.Classname = this.selectedclassname;
      p.Permissionname = this.selectedpermission?.Permissionname;
      p.Appname = "Adressen";
      p.Group_Permission_id = this.selectedgrouppermission ?? 0;
      var url = 'Rechte/SetPermissionofUser';
      dataService.InitbyToken(store.getters.user.token);
      dataService.post<PermissionModel, PermissionModel>(url, p).then(
        (g) => {
          this.changeEmail({ email: this.selectedemail.email });
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Fehler beim Sichern der Rechte ',
            error: e,
          });
        }
      )

    }
    ,
    onRowSelected(evt: any, row: any, index: number) {

    },

    changePermission(e: any): void {
    },

    changeEmail(e: any): void {
      this.selectedemail = this.options.find(f => f.email == e.email);
      var url = 'Rechte/GetPermissionofUser/' + e.email + "/" + this.selectedclassname;
      dataService.InitbyToken(store.getters.user.token);
      dataService.get<PermissionModel[]>(url).then(
        (g) => {
          this.permissionmodels = g;
          if (this.selectedpermission) {
             this.permissionmodels = this.permissionmodels.filter(f => f.Permissionname == this.selectedpermission?.Permissionname);
          }
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Getting permissions',
            error: e,
          });
        }
      )

    },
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
    select(e) {
      this.selectedpermission = e;
    }
  },
  mounted() {

    dataService.InitbyToken(store.getters.user.token);
    this.loginViewModel.getEmails(store.getters.user.token, false).then((e) => {
      this.emails = e;
      this.emails.unshift(<IEmail>{ email: 'Webuser', name: 'Webuser' })
      this.options = [...this.emails];

      var url = 'Rechte/getpermissionliste/' + 'Adressen';
      dataService.InitbyToken(store.getters.user.token);
      dataService.get<Permission[]>(url).then(
        (g) => {
          this.permissions = g.filter(f => f.Permissionname.indexOf("@") == -1
          );
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Getting permissions',
            error: e,
          });
        }
      );

      this.changeEmail({ email: store.getters.user.email });
    });


    var url = 'Rechte/GetPermissionMethods/' + 'Adressen';
    dataService.InitbyToken(store.getters.user.token);
    dataService.get<PermissionMethod[]>(url).then(
      (g) => {
        this.methods = g;
      },
      (e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Getting methoden',
          error: e,
        });
      }
    );

    var url = 'Rechte/GetPermissionGroups';
    dataService.InitbyToken(store.getters.user.token);
    dataService.get<PermissionGroup[]>(url).then(
      (g) => {
        this.permissiongroups = g;
      },
      (e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Getting permissionGroups',
          error: e,
        });
      }
    );
  }

});
</script>
