# urls.py
from django.urls import path
from . import views

urlpatterns = [
    path('build-tree/', views.build_tree_view, name='build_tree'),
    path('predict/', views.predict_view, name='predict'),
    path('status/', views.server_status, name='server_status'),
    path('get-defaults/', views.get_defaults_view, name='get_defaults'),
]