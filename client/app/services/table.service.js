(function () {
  'use strict';

  angular.module('oliveTable').factory('tableService', ['$http', '$filter', function ($http, $filter) {
    var dateFilter = $filter('date');

    function settings() {
      return $http.get('/api/tables/settings').then(function (response) { return response.data; });
    }

    function list(date, time) {
      return $http.get('/api/tables', { params: { date: date, time: time } }).then(function (response) {
        return response.data.tables.map(function (table) {
          return angular.extend({}, table, { name: 'Table ' + String(table.number).padStart(2, '0') });
        });
      });
    }

    function save(table) {
      return table.id ? $http.put('/api/tables/' + table.id, table) : $http.post('/api/tables', table);
    }

    function asDate(value) {
      return new Date(value + 'T00:00:00Z');
    }

    function dateKey(date) {
      return dateFilter(date, 'yyyy-MM-dd', 'UTC');
    }

    function timeLabel(value) {
      var parts = value.split(':').map(Number);
      return (parts[0] % 12 || 12) + ':' + String(parts[1]).padStart(2, '0') + (parts[0] < 12 ? ' AM' : ' PM');
    }

    return { settings: settings, list: list, save: save, asDate: asDate, dateKey: dateKey, timeLabel: timeLabel };
  }]);
}());
