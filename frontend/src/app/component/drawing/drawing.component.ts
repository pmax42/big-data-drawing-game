import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  inject, input,
  OnDestroy,
  output,
  ViewChild
} from '@angular/core';
import {ClearCanvasService} from '../../service/clear-canvas.service';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {AiQueryService, AiQueryResponse} from '../../service/ai-query.service';
import {DrawingService} from '../../service/drawing.service';
import {debounceTime, Subject, switchMap, catchError, of} from 'rxjs';
import {CommonModule} from '@angular/common';
import { ClassWordPipe } from '../../pipe/class-word.pipe';

@Component({
  selector: 'bdp-drawing',
  imports: [
    CommonModule,
    ClassWordPipe
  ],
  templateUrl: './drawing.component.html',
  styleUrl: './drawing.component.scss'
})
export default class DrawingComponent implements AfterViewInit, OnDestroy {
  private readonly clearCanvasService: ClearCanvasService = inject(ClearCanvasService);
  private readonly drawingService = inject(DrawingService);
  private readonly aiQueryService = inject(AiQueryService);

  public drawMatrixChange = output<number[][]>()

  // Prediction state
  public currentPrediction: string | null = null;
  public currentConfidence: number | null = null;
  public isLoadingPrediction = false;
  public predictionError = false;

  // Subject for debouncing prediction requests
  private predictionSubject = new Subject<number[][]>();

  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('container') containerRef!: ElementRef<HTMLDivElement>;

  private ctx!: CanvasRenderingContext2D;
  private drawing = false;
  private resizeObserver!: ResizeObserver;
  constructor() {
    this.clearCanvasService.getClearCanvas().pipe(takeUntilDestroyed()).subscribe(()=>this.clearCanvas())
    this.drawingService.isDrawing = true;
    
    // Set up prediction stream with debouncing
    this.predictionSubject.pipe(
      debounceTime(500), // Wait 500ms after user stops drawing
      switchMap(matrix => {
        this.isLoadingPrediction = true;
        this.predictionError = false;
        return this.aiQueryService.guessDrawing(matrix).pipe(
          catchError(error => {
            console.error('Prediction error:', error);
            this.predictionError = true;
            this.isLoadingPrediction = false;
            return of(null);
          })
        );
      }),
      takeUntilDestroyed()
    ).subscribe(response => {
      this.isLoadingPrediction = false;
      if (response) {
        this.currentPrediction = response.prediction;
        this.currentConfidence = response.confidence;
        this.predictionError = false;
      }
    });
  }

  ngAfterViewInit(): void {
    this.updateCanvasSize();

    const canvas = this.canvasRef.nativeElement;

    canvas.addEventListener('mousedown', this.startDrawing);
    canvas.addEventListener('mouseup', this.stopDrawing);
    canvas.addEventListener('mousemove', this.draw);
    canvas.addEventListener('touchstart', this.startDrawing, { passive: false });
    canvas.addEventListener('touchend', this.stopDrawing, { passive: false });
    canvas.addEventListener('touchmove', this.draw, { passive: false });

    this.resizeObserver = new ResizeObserver(() => this.updateCanvasSize());
    this.resizeObserver.observe(this.containerRef.nativeElement);
  }

  ngOnDestroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    this.drawingService.isDrawing = false;
  }
  private updateCanvasSize() {
    const canvas = this.canvasRef.nativeElement;
    const container = this.containerRef.nativeElement;

    const { width, height } = container.getBoundingClientRect();
    const size = Math.min(width, height);

    canvas.width = size;
    canvas.height = size;

    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    this.ctx.lineCap = 'round';
    this.ctx.strokeStyle = '#000';
    this.ctx.lineWidth = size/75;
  }

  private getPos(event: MouseEvent | TouchEvent): { x: number; y: number } {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    let x = 0,
      y = 0;

    if (event instanceof MouseEvent) {
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
    } else {
      x = event.touches[0].clientX - rect.left;
      y = event.touches[0].clientY - rect.top;
    }
    return { x, y };
  }

  private startDrawing = (event: MouseEvent | TouchEvent): void => {
    event.preventDefault();
    this.drawing = true;
    const pos = this.getPos(event);
    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);
  };

  private draw = (event: MouseEvent | TouchEvent): void => {
    if (!this.drawing) return;
    event.preventDefault();
    const pos = this.getPos(event);
    this.ctx.lineTo(pos.x, pos.y);
    this.ctx.stroke();
  };
  private stopDrawing = (event: MouseEvent | TouchEvent): void => {
    event.preventDefault();
    this.drawing = false;
    this.ctx.closePath();
    this.logDrawingRepresentation();
  };
  
  clearCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Reset drawing state to prevent cursor staying in drawing mode
    this.drawing = false;
    this.ctx.closePath();
    
    // Clear prediction state when canvas is cleared    this.currentPrediction = null;
    this.currentConfidence = null;
    this.isLoadingPrediction = false;
    this.predictionError = false;
  }

  private logDrawingRepresentation(): void {
    const canvas = this.canvasRef.nativeElement;
    const data = this.ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const binary: number[] = [];

    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      binary.push(alpha === 255 ? 1 : 0);
    }
    const matrix: number[][] = [];
    for (let y = 0; y < canvas.height; y++) {
      const row = binary.slice(y * canvas.width, (y + 1) * canvas.width);
      matrix.push(row);
    }
    
    // Emit the matrix for existing game logic
    this.drawMatrixChange.emit(matrix);
    
    // Trigger prediction for real-time feedback
    this.predictionSubject.next(matrix);
  }
}
