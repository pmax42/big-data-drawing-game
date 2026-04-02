import { Pipe, PipeTransform } from '@angular/core';

export const categoryMap: Record<string, string> = {
  'animals': 'Animaux',
  'food': 'Nourriture',
  'objects': 'Objets',
};

export const classWordMap:Record<string, string> = {
  "cat": 'Chat',
  "eyeglasses": 'Lunettes',
  "donut": 'Donut',
  "octopus": 'Pieuvre',
  "banana": 'Banane',
  "t-shirt": 'T-shirt',
  "fish": 'Poisson',
  "carrot": 'Carotte',
  "pizza": 'Pizza',
  "airplane": 'Avion',
  "umbrella": 'Parapluie',
  "broccoli": 'Brocoli',
  "strawberry": 'Fraise',
  "lollipop": 'Sucette',
  "sea%20turtle": 'Tortue',
  "butterfly": 'Papillon',
  "sheep": 'Mouton',
  "spider": 'Araignée',
  "anvil": 'Enclume',
  "ladder": 'Echelle',
  "paper%20clip": 'Trombone (à papier)',
}

@Pipe({
  name: 'classWord'
})
export class ClassWordPipe implements PipeTransform {

  public transform(value: string): string {
    return classWordMap[value] ?? value;
  }

}
