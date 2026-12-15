(function () {
  'use strict';

  angular.module('oliveTable')
    .config(['$routeProvider', '$locationProvider', function ($routeProvider, $locationProvider) {
      $locationProvider.html5Mode(true);

      function rolePage(role, component, title) {
        return {
          template: '<' + component + '></' + component + '>',
          title: title,
          resolve: {
            user: ['authService', '$location', '$q', function (authService, $location, $q) {
              return authService.load().then(function (user) {
                if (!user || user.role !== role) {
                  $location.path(authService.destination(user)).replace();
                  return $q.reject({ redirected: true });
                }
                return user;
              });
            }]
          }
        };
      }

      $routeProvider
        .when('/', { template: '<home-page></home-page>', title: 'Reservations' })
        .when('/login', { template: '<login-page></login-page>', title: 'Sign in' })
        .when('/register', { template: '<register-page></register-page>', title: 'Create an account' })
        .when('/book-table', rolePage('customer', 'book-table-page', 'Book a table'))
        .when('/my-reservations', rolePage('customer', 'my-reservations-page', 'My reservations'))
        .when('/admin/dashboard', rolePage('admin', 'admin-dashboard-page', 'Dashboard'))
        .when('/admin/reservations', rolePage('admin', 'admin-reservations-page', 'Manage reservations'))
        .when('/admin/table-layout', rolePage('admin', 'admin-table-layout-page', 'Table layout'))
        .otherwise({ redirectTo: '/' });
    }])
    .run(['$rootScope', '$document', '$route', function ($rootScope, $document, $route) {
      $rootScope.focusContent = function () { $document[0].getElementById('main-content').focus(); };
      $rootScope.retryRoute = function () { $route.reload(); };
      $rootScope.$on('$routeChangeStart', function () { $rootScope.routeProblem = ''; });
      $rootScope.$on('$routeChangeSuccess', function (event, route) {
        $document[0].title = (route.title || 'Reservations') + ' | The Olive Table';
      });
      $rootScope.$on('$routeChangeError', function (event, route, prior, error) {
        if (!error.redirected) {
          $rootScope.routeProblem = 'The page could not be loaded. Please try again.';
        }
      });
    }]);
}());
