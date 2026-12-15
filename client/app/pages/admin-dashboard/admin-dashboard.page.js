(function () {
  'use strict';

  angular.module('oliveTable').component('adminDashboardPage', {
    templateUrl: '/app/pages/admin-dashboard/admin-dashboard.page.html',
    controller: ['tableService', 'reservationService', '$q', function (tableService, reservationService, $q) {
      var vm = this;
      vm.statuses = [{ key: 'confirmed', name: 'Confirmed' }, { key: 'completed', name: 'Completed' }, { key: 'cancelled', name: 'Cancelled' }];

      vm.countReservations = function () {
        var date = tableService.dateKey(vm.date);
        var matches = vm.reservations.filter(function (reservation) { return reservation.date === date; });
        vm.counts = vm.statuses.map(function (status) {
          return {
            key: status.key,
            name: status.name,
            total: matches.filter(function (reservation) { return reservation.status === status.key; }).length
          };
        });
      };

      vm.load = function () {
        vm.loading = true;
        vm.error = '';
        $q.all([tableService.settings(), reservationService.list()]).then(function (data) {
          vm.date = vm.date || tableService.asDate(data[0].today);
          vm.reservations = data[1];
          vm.countReservations();
        }).catch(function (error) {
          vm.error = error.data?.message || 'Could not load the dashboard.';
        }).finally(function () { vm.loading = false; });
      };
      vm.$onInit = vm.load;
    }]
  });
}());
