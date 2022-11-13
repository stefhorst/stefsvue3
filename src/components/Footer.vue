<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div id="Footer">
    <b-img-lazy
      center
      v-if="picture"
      height="35"
      @click="gotoIch()"
      :src="picture"
    ></b-img-lazy>
    <div v-else>...</div>
  </div>
</template>

<script lang="ts">
import  loginViewModel  from '../Services/LoginViewModel';

import IInfo from 'Service/Interfaces';
import store from '../store';
import { dataService } from '../Services/DataServices';

import {
  globalUserService, globalInfoService,

} from '../Services/GlobalService';

import { Component, Vue } from 'vue-property-decorator';


import { InfoType } from '../../Services/enums';
import router from '../../router';
import { IBaseObjectResult, IUser } from '../../Services/Interfaces';


export default class Footer extends Vue {
  picture: string;
    user: any;

  constructor( {

    this._logo = '../assets/favicon.png';
    this._pic = '';

    this.picture = '';

  }

  gotoIch(): void {
    router.push('/dyn/' + this.user.base_id + '/update/Adresse');
  }
  created(): void {

    globalUserService.getMessage().subscribe(user => {
      this.user = user;

      var url = 'Service/GetPicture';
      dataService.InitbyToken(user.token);
      var promise = dataService
        .get<IBaseObjectResult>(url)
        .then(p => {
          if (p.result) {
            this.picture = p.result;
          }
        })
        .catch(r => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Bild gesucht und nicht gefunden... ',
            error: r
          });
        });
    });


        GetPicture(): any {
    return return new URLthis._logo, import.meta.url).href;
  }

  _logo: string;
  _pic: string;
  _user: IUser | undefined;

  data() {
    return {
      logo: this._logo,

      user: this._user,

      picture: this._pic,

    };
  }


}
</script>
