(function () {
  'use strict';

  angular.module('oliveTable').component('siteNavbar', {
    templateUrl: '/app/components/navbar/navbar.component.html',
    controller: ['authService', '$location', function (authService, $location) {
      var vm = this;
      vm.auth = authService;
      vm.links = {
        customer: [{ label: 'Book a table', path: '/book-table' }, { label: 'My reservations', path: '/my-reservations' }],
        admin: [{ label: 'Dashboard', path: '/admin/dashboard' }, { label: 'Reservations', path: '/admin/reservations' },
          { label: 'Table layout', path: '/admin/table-layout' }]
      };
      vm.$onInit = function () {
        vm.loading = true;
        authService.load().catch(angular.noop).finally(function () { vm.loading = false; });
      };
      vm.isActive = function (path) { return $location.path() === path; };
      vm.logout = function () {
        vm.error = '';
        vm.signingOut = true;
        authService.logout().then(function () {
          $location.path('/').replace();
        }).catch(function () {
          vm.error = 'Could not sign out. Please try again.';
        }).finally(function () { vm.signingOut = false; });
      };
    }]
  });
}());
