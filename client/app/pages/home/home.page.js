(function () {
  'use strict';

  angular.module('oliveTable').component('homePage', {
    templateUrl: '/app/pages/home/home.page.html',
    controller: ['authService', 'tableService', function (authService, tableService) {
      var vm = this;
      vm.auth = authService;
      vm.timeLabel = tableService.timeLabel;
      vm.$onInit = function () {
        tableService.settings().then(function (settings) { vm.settings = settings; }).catch(function () {
          vm.hoursError = 'Opening hours are temporarily unavailable.';
        });
      };
    }]
  });
}());
