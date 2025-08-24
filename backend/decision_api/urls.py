from django.urls import path
from . import views

urlpatterns = [
    path('build-tree/', views.build_tree, name='build_tree'),
    path('predict/', views.predict, name='predict'),
    path('status/', views.status_check, name='status_check'),
]

# Add this to handle OPTIONS requests for all endpoints
from django.views.decorators.http import require_http_methods
from django.http import JsonResponse

def options_handler(request, *args, **kwargs):
    response = JsonResponse({})
    response["Access-Control-Allow-Origin"] = "http://localhost:3000"
    response["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response["Access-Control-Allow-Headers"] = "Content-Type"
    response["Access-Control-Allow-Credentials"] = "true"
    return response

# Add OPTIONS handlers for all endpoints
for pattern in urlpatterns:
    path_str = pattern.pattern._route
    urlpatterns.append(path(path_str, options_handler, name=f'{pattern.name}_options'))