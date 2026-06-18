import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButtons, IonButton, IonIcon, IonCard, IonCardHeader, IonItem, 
  IonLabel, IonBadge, IonCardContent, IonGrid, IonRow, IonCol, 
  IonSpinner, IonModal, IonInput, IonToggle } from '@ionic/angular/standalone';
import { Observable } from 'rxjs';
import { PlayerService } from '../services/player';
import type { Player } from '../services/player';
import { 
  IonicModule, 
  ModalController, 
  AlertController,
} from '@ionic/angular';
import { CommonModule } from '@angular/common';



@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonHeader, CommonModule, FormsModule, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon, IonCard, IonCardHeader, IonItem, IonLabel, IonBadge, IonCardContent, IonGrid, IonRow, IonCol, IonSpinner, IonModal, IonInput, IonToggle],
})
export class HomePage implements OnInit {
  
  players$! : Observable<Player[]>;
  
  selectedPlayer: Player = this.getEmptyPlayer();
  isModalOpen = false;
  isEditMode = false;

  constructor(
    private playerService : PlayerService,
    private alertController : AlertController,
    private cdr : ChangeDetectorRef
  ){}


  loadPlayers(){
      this.players$ = this.playerService.getPlayers();
  }

  ngOnInit(): void {
    this.loadPlayers();
  }

  

  getEmptyPlayer(): Player{
    return {
      name: '',
      numero: 10,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
      matchesPlayed: 0,
      isInjured: false
    };
  }

  openAddModal(){
    this.isEditMode = false;
    this.selectedPlayer = this.getEmptyPlayer();
    this.isModalOpen = true;
  }

  openEditModal(player : Player){
    this.isEditMode = true;
    this.selectedPlayer = {...player};
    this.isModalOpen = true;
  }

  closeModal(){
    this.isModalOpen = false;
  }

  savePlayer(){
    if(!this.selectedPlayer.name){
      this.alertController.create({
        header : 'Greska',
        message : 'Mora se uneti ime igraca',
        buttons : ['OK']   
      }).then(alert => alert.present());
      return;
    }

    if(this.isEditMode){
      this.playerService.updatePlayer(this.selectedPlayer).subscribe({
        next: () => {
          this.closeModal();
          this.loadPlayers();
        },
        error: (err) => console.error("Greska pri izmeni: ", err)
      });
    }else{
      this.playerService.addPlayer(this.selectedPlayer).subscribe({
        next : () => {
          this.closeModal();
          this.loadPlayers();
        },
        error : (err) => console.error("Greska pri dodavanju: ", err)
      });
    }
  }

  async deletePlayer(id : string | undefined){
    if(!id){
      return;
    }

    const alert = await this.alertController.create({
      header : 'Potvrda brisanja',
      message : 'Da li ste sigutrni da zelite obrisati igraca?',
      buttons : [
        {text : 'Odustani', role : 'cancel'},
        {
          text : 'Obrisi',
          role : 'destructive',
          handler: () => {
            this.playerService.deletePlayer(id).subscribe({
              next : () => {
                console.log("Igrac je uspesno obrisan");
                this.loadPlayers();
                this.cdr.detectChanges();
              },
              error : (err) => console.log("Greska pri brisanju: ", err)
            });
          } 
        }
      ]
    });

    await alert.present();

  }




  

}
