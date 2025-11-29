import TextCursor from '../components/TextCursor';

interface MathCursorDemoProps {
  symbol?: string;
  className?: string;
}

const MathCursorDemo: React.FC<MathCursorDemoProps> = ({ 
  symbol, 
  className = "" 
}) => {
  return (
    <div className={`relative min-h-screen ${className}`}>
      <TextCursor 
        text={symbol} // If symbol is undefined, it will use random math symbols
        spacing={60}
        followMouseDirection={true}
        randomFloat={true}
        exitDuration={0.4}
        removalInterval={25}
        maxPoints={8}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center space-y-4 p-8 bg-background/80 backdrop-blur-sm rounded-lg border">
          <h2 className="text-2xl font-bold">Mathematical Mouse Cursor</h2>
          <p className="text-muted-foreground max-w-md">
            Move your mouse around to see mathematical symbols follow your cursor!
          </p>
          <div className="text-sm text-muted-foreground">
            {symbol ? `Using symbol: ${symbol}` : 'Using random mathematical symbols'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MathCursorDemo;