import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';


export interface Player{
  id? : string,
  name: string,
  numero : number,
  goals : number,
  assists: number,
  yellowCards : number,
  redCards : number,
  matchesPlayed : number,
  isInjured : boolean
}

@Injectable({
  providedIn: 'root',
})
export class PlayerService {
  
  private dbUrl = "https://barcelona-stats-app-default-rtdb.firebaseio.com/players";
  constructor(private http: HttpClient){}

  getPlayers() : Observable<Player[]>{
      return this.http.get<{[key: string]: Player}>(`${this.dbUrl}.json`).pipe(
        map(responseData => {
          const playersArray : Player[] = [];
          if(!responseData){
            return playersArray;
          }
          for(const key in responseData){
            if(responseData.hasOwnProperty(key)){
              playersArray.push({ ...responseData[key], id: key});
            }
          }
          return playersArray;
        })
      );
  }

  addPlayer(player : Player) : Observable<any>{
    return this.http.post(`${this.dbUrl}.json`, player);
  }

  
  updatePlayer(player : Player) : Observable<any>{
      const {id, ...playerData} = player;
      return this.http.put(`${this.dbUrl}/${id}.json`, playerData);
  }

  deletePlayer(id : string) : Observable<any>{
    return this.http.delete(`${this.dbUrl}/${id}.json`);
  }

}
