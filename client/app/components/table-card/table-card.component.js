(function () {
  'use strict';

  angular.module('oliveTable').component('tableCard', {
    bindings: { table: '<', selected: '<', selectable: '<', disabled: '<', onSelect: '&?', onEdit: '&?' },
    templateUrl: '/app/components/table-card/table-card.component.html'
  });
}());
