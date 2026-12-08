import { inject, Injectable, signal } from '@angular/core';

import { Place } from './place.model';
import { HttpClient } from '@angular/common/http';
import { map, catchError, throwError, tap } from 'rxjs';
import { ErrorService } from '../shared/error.service';

@Injectable({
  providedIn: 'root',
})
export class PlacesService {
  private errorService = inject(ErrorService);
  private httpClient = inject(HttpClient);
  private userPlaces = signal<Place[]>([]);

  baseUrl = 'http://localhost:3000';

  loadedUserPlaces = this.userPlaces.asReadonly();

  loadAvailablePlaces() {
    return this.fetchPlaces(`${this.baseUrl}/places`, 'Something went wrong fetching the available places. Please try again later.');
  }

  loadUserPlaces() {
    return this.fetchPlaces(`${this.baseUrl}/user-places`, 'Something went wrong fetching the favourite places. Please try again later.')
      .pipe(
        tap({ next: (userPlaces) => this.userPlaces.set(userPlaces) })
      );
  }

  addPlaceToUserPlaces(place: Place) {
    const prevPlaces = this.userPlaces();

    if (!prevPlaces.some((p) => p.id === place.id)) {
      this.userPlaces.set([...prevPlaces, place]); // add new place to the old places array
    }

    return this.httpClient.put(`${this.baseUrl}/user-places`, {
      placeId: place.id
    }).pipe(catchError(error => {
      this.userPlaces.set(prevPlaces);
      this.errorService.showError('Failed to store selected place. ')
      return throwError(() => new Error('Failed to store selected place. '))
    }))
  }

  removeUserPlace(url: string, place: Place) {
    const prevPlaces = this.userPlaces();

    if (prevPlaces.some((p) => p.id === place.id)) {
      this.userPlaces.set(prevPlaces.filter(p => p.id !== place.id)); // add new place to the old places array
    }

    console.log('remove call enter', `${this.baseUrl}${url}`)
    return this.httpClient.delete(`${this.baseUrl}${url}`).pipe(
      catchError(error => {
        this.userPlaces.set(prevPlaces);
        this.errorService.showError('Failed to delete selected place. ')
        return throwError(() => new Error('Failed to delete selected place. '))
      })
    );
  }

  private fetchPlaces(url: string, errorMessage: string) {
    return this.httpClient.get<{ places: Place[] }>(`${url}`).pipe(
      map((resData) => resData?.places),
      catchError((error) => {
        console.log(error);
        return throwError(() => new Error(errorMessage))
      })
      , tap((value) => console.log('places: ', value)))
  }
}
