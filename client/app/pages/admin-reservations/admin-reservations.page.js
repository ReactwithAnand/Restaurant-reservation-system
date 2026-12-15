(function () {
  'use strict';

  angular.module('oliveTable').component('adminReservationsPage', {
    templateUrl: '/app/pages/admin-reservations/admin-reservations.page.html',
    controller: ['tableService', 'reservationService', function (tableService, reservationService) {
      var vm = this;
      vm.filters = {};
      vm.reservations = [];

      vm.applyFilters = function () {
        var date = tableService.dateKey(vm.filters.date);
        vm.filtered = vm.reservations.filter(function (reservation) {
          return (!date || reservation.date === date) && (!vm.filters.status || reservation.status === vm.filters.status);
        });
      };

      vm.clearFilters = function () {
        vm.filters = {};
        vm.applyFilters();
      };

      vm.load = function () {
        vm.loading = true;
        vm.loadError = '';
        return reservationService.list().then(function (reservations) {
          vm.reservations = reservations;
          vm.applyFilters();
        }).catch(function (error) {
          vm.loadError = error.data?.message || 'Could not load reservations.';
        }).finally(function () { vm.loading = false; });
      };
      vm.$onInit = vm.load;

      vm.update = function (reservation, status) {
        if (vm.saving) return;
        vm.saving = true;
        vm.error = '';
        vm.notice = '';
        reservationService.setStatus(reservation.id, status).then(function () {
          vm.notice = status === 'completed' ? 'Reservation marked completed.' : 'Reservation cancelled.';
          return vm.load();
        }).catch(function (error) {
          vm.error = error.data?.message || 'Could not update the reservation. Please try again.';
          return vm.load();
        }).finally(function () { vm.saving = false; });
      };
    }]
  });
}());
