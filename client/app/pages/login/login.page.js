(function () {
  'use strict';

  angular.module('oliveTable').component('loginPage', {
    templateUrl: '/app/pages/login/login.page.html',
    controller: ['authService', '$location', function (authService, $location) {
      var vm = this;
      vm.form = {};
      vm.submit = function (form) {
        if (form.$invalid || vm.saving) return;
        vm.error = '';
        vm.saving = true;
        authService.login(vm.form).then(function (user) {
          $location.path(authService.destination(user)).replace();
        }).catch(function (error) {
          vm.error = error.data?.message || 'Unable to sign in. Please try again.';
        }).finally(function () { vm.saving = false; });
      };
    }]
  });
}());
