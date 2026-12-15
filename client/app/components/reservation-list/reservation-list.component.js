(function () {
  'use strict';

  angular.module('oliveTable').component('reservationList', {
    bindings: { reservations: '<', admin: '<', busy: '<', emptyText: '@', onCancel: '&?', onComplete: '&?' },
    templateUrl: '/app/components/reservation-list/reservation-list.component.html',
    controller: function () {
      var vm = this;
      vm.canCancel = function (reservation) {
        return vm.onCancel && reservation.status === 'confirmed' && (vm.admin || reservation.isUpcoming);
      };
    }
  });
}());
