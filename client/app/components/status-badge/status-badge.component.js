(function () {
  'use strict';

  angular.module('oliveTable').component('statusBadge', {
    bindings: { status: '<' },
    templateUrl: '/app/components/status-badge/status-badge.component.html',
    controller: function () {
      this.labels = {
        available: 'Available', reserved: 'Reserved', out_of_service: 'Out of service',
        confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled'
      };
    }
  });
}());
