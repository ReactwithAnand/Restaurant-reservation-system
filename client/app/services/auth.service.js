(function () {
  'use strict';

  angular.module('oliveTable').factory('authService', ['$http', function ($http) {
    var service = { user: null, load: load, login: login, register: register, logout: logout, destination: destination };
    var pending;

    function remember(response) {
      service.user = response.data.user;
      return service.user;
    }

    function load() {
      if (!pending) {
        pending = $http.get('/api/auth/me').then(remember).finally(function () { pending = null; });
      }
      return pending;
    }

    function login(form) {
      return $http.post('/api/auth/login', form).then(remember);
    }

    function register(form) {
      return $http.post('/api/auth/register', form).then(remember);
    }

    function logout() {
      return $http.post('/api/auth/logout', {}).then(function () { service.user = null; });
    }

    function destination(user) {
      if (!user) return '/login';
      return user.role === 'admin' ? '/admin/dashboard' : '/book-table';
    }

    return service;
  }]);
}());
