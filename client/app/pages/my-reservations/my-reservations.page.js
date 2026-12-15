(function () {
  'use strict';

  angular.module('oliveTable').component('myReservationsPage', {
    templateUrl: '/app/pages/my-reservations/my-reservations.page.html',
    controller: ['reservationService', function (reservationService) {
      var vm = this;

      function upcoming(reservation) {
        return reservation.status === 'confirmed' && reservation.isUpcoming;
      }

      vm.load = function () {
        vm.loading = true;
        vm.loadError = '';
        return reservationService.list().then(function (reservations) {
          vm.upcoming = reservations.filter(upcoming).reverse();
          vm.past = reservations.filter(function (reservation) { return !upcoming(reservation); });
        }).catch(function (error) {
          vm.loadError = error.data?.message || 'Could not load your reservations.';
        }).finally(function () { vm.loading = false; });
      };
      vm.$onInit = vm.load;

      vm.cancel = function (reservation) {
        if (vm.saving) return;
        vm.saving = true;
        vm.error = '';
        vm.notice = '';
        reservationService.setStatus(reservation.id, 'cancelled').then(function () {
          vm.notice = 'Reservation cancelled.';
          return vm.load();
        }).catch(function (error) {
          vm.error = error.data?.message || 'Could not cancel the reservation. Please try again.';
          return vm.load();
        }).finally(function () { vm.saving = false; });
      };
    }]
  });
}());
