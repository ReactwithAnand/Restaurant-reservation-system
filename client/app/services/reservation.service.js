(function () {
  'use strict';

  angular.module('oliveTable').factory('reservationService', ['$http', '$filter', 'tableService', function ($http, $filter, tableService) {
    var dateFilter = $filter('date');

    function forDisplay(reservation) {
      return angular.extend({}, reservation, {
        dateLabel: dateFilter(tableService.asDate(reservation.date), 'EEE, MMM d, y', 'UTC'),
        timeLabel: tableService.timeLabel(reservation.time) + ' – ' + tableService.timeLabel(reservation.endTime)
      });
    }

    function list() {
      return $http.get('/api/reservations').then(function (response) {
        return response.data.reservations.map(forDisplay);
      });
    }

    function book(criteria) {
      return $http.post('/api/reservations', criteria).then(function (response) {
        return forDisplay(response.data.reservation);
      });
    }

    function setStatus(id, status) {
      return $http.patch('/api/reservations/' + id + '/status', { status: status }).then(function (response) {
        return forDisplay(response.data.reservation);
      });
    }

    return { list: list, book: book, setStatus: setStatus, lastSearch: null };
  }]);
}());
