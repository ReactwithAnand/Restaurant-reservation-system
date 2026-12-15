(function () {
  'use strict';

  angular.module('oliveTable').component('bookTablePage', {
    templateUrl: '/app/pages/book-table/book-table.page.html',
    controller: ['tableService', 'reservationService', 'authService', '$window', '$document',
      function (tableService, reservationService, authService, $window, $document) {
        var vm = this;
        var customerId = authService.user.id;
        var mobile = $window.matchMedia('(max-width: 760px)');
        vm.timeLabel = tableService.timeLabel;
        vm.tables = [];

        vm.loadSettings = function () {
          vm.loadingSettings = true;
          vm.settingsError = '';
          tableService.settings().then(function (settings) {
            vm.settings = settings;
            var saved = reservationService.lastSearch;
            if (!saved || saved.userId !== customerId) return;
            var criteria = saved.criteria;
            if (criteria.date > settings.today || (criteria.date === settings.today && criteria.time > settings.currentTime)) {
              vm.initialCriteria = criteria;
              return vm.search(criteria);
            }
          }).catch(function () {
            vm.settingsError = 'Could not load the booking form. Please try again.';
          }).finally(function () { vm.loadingSettings = false; });
        };
        vm.$onInit = vm.loadSettings;

        vm.resetSearch = function () {
          reservationService.lastSearch = null;
          vm.criteria = null;
          vm.selected = null;
          vm.confirmation = null;
          vm.bookingError = '';
          vm.searchError = '';
        };

        function loadTables() {
          vm.searching = true;
          vm.searchError = '';
          vm.tables = [];
          return tableService.list(vm.criteria.date, vm.criteria.time).then(function (tables) {
            vm.tables = tables.filter(function (table) {
              return table.capacity >= vm.criteria.guests && table.availability === 'available';
            });
          }).catch(function (error) {
            vm.searchError = error.data?.message || 'Could not check availability. Please try again.';
          }).finally(function () { vm.searching = false; });
        }

        vm.search = function (criteria) {
          vm.resetSearch();
          vm.criteria = criteria;
          reservationService.lastSearch = { userId: customerId, criteria: criteria };
          vm.seatingDate = tableService.asDate(criteria.date);
          return loadTables();
        };

        vm.select = function (table) {
          vm.selected = table;
          vm.bookingError = '';
          vm.confirmation = null;
          if (mobile.matches) $document[0].getElementById('booking-summary').focus();
        };

        vm.confirm = function () {
          if (!vm.selected || vm.booking || vm.searching) return;
          vm.booking = true;
          vm.bookingError = '';
          var booking = angular.extend({ tableId: vm.selected.id }, vm.criteria);
          reservationService.book(booking).then(function (reservation) {
            vm.confirmation = reservation;
            vm.selected = null;
            return loadTables();
          }).catch(function (error) {
            vm.bookingError = error.data?.message || 'Could not confirm the reservation. Please try again.';
            if (error.status === 409) {
              vm.selected = null;
              return loadTables();
            }
          }).finally(function () {
            vm.booking = false;
            if (mobile.matches) $document[0].getElementById('booking-results')?.scrollIntoView();
          });
        };
      }]
  });
}());
