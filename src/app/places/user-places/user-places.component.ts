import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';

import { PlacesContainerComponent } from '../places-container/places-container.component';
import { PlacesComponent } from '../places.component';
import { HttpClient } from '@angular/common/http';
import { map, catchError, throwError, tap } from 'rxjs';
import { Place } from '../place.model';
import { PlacesService } from '../places.service';

@Component({
  selector: 'app-user-places',
  standalone: true,
  templateUrl: './user-places.component.html',
  styleUrl: './user-places.component.css',
  imports: [PlacesContainerComponent, PlacesComponent],
})
export class UserPlacesComponent implements OnInit {
  baseUrl = 'http://localhost:3000'
  isFetching = signal(false);
  error = signal('');

  private placesService = inject(PlacesService);
  private destroyRef = inject(DestroyRef);
  places = this.placesService?.loadedUserPlaces; // getting the places from the service as readonly

  // constructor (private httpClient: HttpClient){}
  ngOnInit(): void { // Once the Component is ready
    this.isFetching.set(true);

    const subscription = this.placesService.loadUserPlaces().subscribe({
        error: (error: Error) => {
          this.error.set(error.message);
        },
        complete: () => {
          this.isFetching.set(false);
        }
      });

    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe();
    })
  }

  onRemoveUserPlace(place: Place){
    const subscription = this.placesService.removeUserPlace(`/user-places/${place.id}`, place)
    .subscribe({
      complete: () => {},
      error: (error: Error) => {}
    })

    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe();
    })
  }
}
