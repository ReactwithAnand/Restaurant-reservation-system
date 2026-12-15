(function () {
  'use strict';

  angular.module('oliveTable').component('bookingForm', {
    bindings: { settings: '<', initialCriteria: '<?', busy: '<', onSearch: '&', onChange: '&?' },
    templateUrl: '/app/components/booking-form/booking-form.component.html',
    controller: ['tableService', function (tableService) {
      var vm = this;
      vm.timeLabel = tableService.timeLabel;
      vm.guests = 2;

      vm.updateTimes = function () {
        var date = tableService.dateKey(vm.date);
        vm.times = date === vm.settings.today ? vm.settings.slots.filter(function (slot) {
          return slot > vm.settings.currentTime;
        }) : vm.settings.slots;
        if (vm.times.indexOf(vm.time) === -1) vm.time = vm.times[0];
      };

      vm.$onChanges = function (changes) {
        if (!changes.settings || !vm.settings) return;
        if (vm.initialCriteria) {
          vm.date = tableService.asDate(vm.initialCriteria.date);
          vm.time = vm.initialCriteria.time;
          vm.guests = vm.initialCriteria.guests;
        } else {
          vm.date = tableService.asDate(vm.settings.today);
        }
        vm.updateTimes();
        if (!vm.times.length) {
          vm.date.setUTCDate(vm.date.getUTCDate() + 1);
          vm.updateTimes();
        }
      };

      vm.changed = function () {
        vm.updateTimes();
        if (vm.onChange) vm.onChange();
      };

      vm.search = function (form) {
        if (form.$invalid || vm.busy) return;
        vm.onSearch({ criteria: { date: tableService.dateKey(vm.date), time: vm.time, guests: vm.guests } });
      };
    }]
  });
}());
