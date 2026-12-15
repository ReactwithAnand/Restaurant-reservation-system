(function () {
  'use strict';

  angular.module('oliveTable').component('adminTableLayoutPage', {
    templateUrl: '/app/pages/admin-table-layout/admin-table-layout.page.html',
    controller: ['tableService', '$timeout', '$document', function (tableService, $timeout, $document) {
      var vm = this;
      vm.timeLabel = tableService.timeLabel;

      vm.loadSettings = function () {
        vm.loadingSettings = true;
        vm.settingsError = '';
        tableService.settings().then(function (settings) {
          vm.settings = settings;
          vm.date = tableService.asDate(settings.today);
          vm.time = settings.slots[0];
          return vm.applyFilter();
        }).catch(function () {
          vm.settingsError = 'Could not load the layout settings.';
        }).finally(function () { vm.loadingSettings = false; });
      };
      vm.$onInit = vm.loadSettings;

      vm.loadTables = function () {
        vm.loadingTables = true;
        vm.error = '';
        return tableService.list(tableService.dateKey(vm.serviceDate), vm.serviceTime).then(function (tables) {
          vm.tables = tables;
        }).catch(function (error) {
          vm.error = error.data?.message || 'Could not load the table layout.';
        }).finally(function () { vm.loadingTables = false; });
      };

      vm.applyFilter = function (form) {
        if ((form && form.$invalid) || vm.loadingTables || vm.saving) return;
        vm.serviceDate = vm.date;
        vm.serviceTime = vm.time;
        return vm.loadTables();
      };

      vm.edit = function (table) {
        vm.editError = '';
        vm.notice = '';
        vm.draft = table ? { id: table.id, number: table.number, capacity: table.capacity, status: table.status }
          : { capacity: 2, status: 'available' };
        $timeout(function () { $document[0].getElementById('table-number')?.focus(); });
      };

      vm.closeEditor = function () { vm.draft = null; };

      vm.save = function (form) {
        if (form.$invalid || vm.saving) return;
        vm.saving = true;
        vm.editError = '';
        tableService.save(vm.draft).then(function () {
          vm.notice = vm.draft.id ? 'Table updated.' : 'Table added.';
          vm.closeEditor();
          return vm.loadTables();
        }).catch(function (error) {
          vm.editError = error.data?.message || 'Could not save the table. Please try again.';
        }).finally(function () { vm.saving = false; });
      };
    }]
  });
}());
